import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import AddToDoModal from "../lead/AddToDoModal";
import NewGenderPage from "../subModals/NewGenderPage";
import AddSalutation from "../subModals/AddSalutation";

function SearchableDropdown({
  options = [],
  value,
  onChange,
  placeholder,
  entityName,
  onCreateNew,
  loading = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(opt => {
    if (!opt || opt === undefined) return false;
    return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center", width: "100%" }}>
      <div className="searchable-wrapper" ref={dropdownRef} style={{ flex: 1, position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          className="emp-input"
          style={{ width: "100%" }}
          value={value || searchTerm}
          onClick={() => !loading && setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onChange(e.target.value);
            setIsOpen(true);
          }}
          placeholder={loading ? `Loading ${entityName}...` : placeholder}
          disabled={loading}
        />
        {isOpen && !loading && (
          <div className="dropdown-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.slice(0, 20).map(opt => (
                <div
                  key={opt}
                  className="dropdown-item"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div className="dropdown-item" style={{ color: "#868e96", fontStyle: "italic" }}>
                No results found
              </div>
            )}
            <div style={{ borderTop: '1px solid #e2e8f0', margin: '4px 0' }} />
            {onCreateNew && (
              <div
                className="dropdown-item"
                style={{ color: "#099268", fontWeight: 600 }}
                onClick={() => {
                  onCreateNew();
                  setIsOpen(false);
                }}
              >
                + Create {getDoctypeAlias('New')} {entityName}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const CreateEmployee = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("Overview");
  const [activeSubModal, setActiveSubModal] = useState(null);
  const openSubModal = (modalName) => setActiveSubModal(modalName);
  const closeSubModal = () => setActiveSubModal(null);

  // Sidebar Feature States
  const [assignedTo, setAssignedTo] = useState("");
  const [assignedToName, setAssignedToName] = useState("");
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState([]);

  // Tags state
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);

  // Share state
  const [shareEmails, setShareEmails] = useState([]);
  const [shareInput, setShareInput] = useState("");
  const [isShareInputOpen, setIsShareInputOpen] = useState(false);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags(prev => [...prev, trimmed]);
    }
    setTagInput("");
    setIsTagInputOpen(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  };

  const handleAddShare = () => {
    const trimmed = shareInput.trim();
    if (trimmed && !shareEmails.includes(trimmed)) {
      setShareEmails(prev => [...prev, trimmed]);
    }
    setShareInput("");
    setIsShareInputOpen(false);
  };

  const handleRemoveShare = (emailToRemove) => {
    setShareEmails(prev => prev.filter(e => e !== emailToRemove));
  };

  const handlePendingFileUpload = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setPendingAttachments(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removePendingAttachment = (indexToRemove) => {
    setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
  };



  // Dropdown states
  const [genders, setGenders] = useState([]);
  const [salutations, setSalutations] = useState([]);
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [namingSeriesList, setNamingSeriesList] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [eduQualifications, setEduQualifications] = useState([]);
  const [prevWorkExperience, setPrevWorkExperience] = useState([]);
  const [historyInCompany, setHistoryInCompany] = useState([]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [genRes, salRes, usrRes, compRes, costRes, currRes, accRes, namingRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/genders`, { headers }),
          axios.get(`${API_BASE_URL}/salutations`, { headers }),
          axios.get(`${API_BASE_URL}/users`, { headers }),
          axios.get(`${API_BASE_URL}/companies`, { headers }),
          axios.get(`${API_BASE_URL}/cost-centers`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/currencies`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/accounts`, { headers }).catch(() => ({ data: [] })),
          axios.get(`${API_BASE_URL}/naming-series-setup/Employee`, { headers }).catch(() => ({ data: {} }))
        ]);

        setGenders(genRes.data || []);
        setSalutations(salRes.data || []);
        setUsers(usrRes.data.users || []);
        setCompanies(compRes.data || []);
        setCostCenters(costRes.data?.data || costRes.data || []);
        setCurrencies(currRes.data?.data || currRes.data || []);
        setAccounts(accRes.data?.data || accRes.data || []);

        if (namingRes.data && namingRes.data.series_list) {
          const seriesArray = namingRes.data.series_list.split('\n').map(s => s.trim()).filter(s => s);
          setNamingSeriesList(seriesArray);
        }

        setDesignations(desigRes.data?.data || desigRes.data || []);
        setDepartments(deptRes.data?.data || deptRes.data || []);
        setFormData(prev => {
          const currentSeries = prev.series;
          if (namingRes.data && namingRes.data.series_list) {
            const seriesArray = namingRes.data.series_list.split('\n').map(s => s.trim()).filter(s => s);
            if (!currentSeries || !seriesArray.includes(currentSeries)) {
              return { ...prev, series: seriesArray.length > 0 ? seriesArray[0] : "" };
            }
          }
          return prev;
        });
      } catch (err) {
        console.error("Failed to fetch dropdown data", err);
      }
    };
    fetchDropdowns();
  }, []);

  useEffect(() => {
    const newDept = sessionStorage.getItem('newlyCreatedDepartment');
    if (newDept) {
      setFormData(prev => ({ ...prev, department: newDept }));
      setDepartments(prev => {
        if (!prev.includes(newDept)) return [...prev, newDept];
        return prev;
      });
      sessionStorage.removeItem('newlyCreatedDepartment');
      sessionStorage.removeItem('empFormData'); // clean up as it was restored
    }
  }, []);

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('empFormData');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse empFormData", e);
      }
    }
    return {
      series: "HR-EMP-",
      first_name: "",
      middle_name: "",
      last_name: "",
      gender: "",
      date_of_birth: "",
      salutation: "",
      status: "Active",
      user_id: "",
      company: "",
      department: "",
      employment_type: "",
      designation: "",
      reports_to: "",
      branch: "",
      grade: "",
      date_of_joining: "",
      confirmation_date: "",
      notice_days: "",
      job_applicant: "",
      contract_end_date: "",
      date_of_retirement: "",
      offer_date: "",
      mobile: "",
      personal_email: "",
      prefered_contact_email: "",
      personal_mobile_number: "",
      company_email: "",
      unsubscribed: false,
      reference_mobile_number: "",
      current_address: "",
      permanent_address: "",
      current_address_is: "",
      permanent_address_is: "",
      emergency_contact_name: "",
      emergency_phone: "",
      relation: "",
      attendance_device_id: "",
      holiday_list: "",
      default_shift: "",
      expense_approver: "",
      leave_approver: "",
      shift_request_approver: "",
      ctc: "",
      salary_currency: "AED",
      salary_mode: "",
      employee_advance_account: "",
      payroll_cost_center: "",
      basic_salary: "",
      hra: "",
      ta: "",
      marital_status: "",
      blood_group: "",
      family_background: "",
      health_details: "",
      health_insurance_provider: "",
      passport_number: "",
      passport_date_of_issue: "",
      passport_valid_upto: "",
      passport_place_of_issue: "",
      visa_number: "",
      visa_start_date: "",
      visa_valid_upto: "",
      visa_issuing_department: "",
      labour_card_number: "",
      labour_card_starting_date: "",
      labour_card_valid_upto: "",
      labour_card_issuing_department: "",
      driving_licence_number: "",
      driving_licence_issue_date: "",
      driving_licence_expiry_date: "",
      driving_licence_place_of_issue: "",
      emirates_id: "",
      emirates_id_date_of_issue: "",
      emirates_id_valid_upto: "",
      emirates_id_department_of_issue: "",
      visa_attached: false,
      emirates_id_attached: false,
      labour_card_attached: false,
      passport_attached: false,
      driving_license_attached: false,
      insurance_attached: false,
      bio: "",
      resignation_letter_date: "",
      exit_interview_held_on: "",
      leave_encashed: "",
      relieving_date: "",
      new_workplace: "",
      reason_for_leaving: "",
      feedback: "",
    };
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (value === "CREATE_NEW") {
      if (name === "series") {
        navigate("/naming-series", { state: { returnTo: location.pathname } });
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const requiredFields = [
      { field: 'series', name: 'Series' },
      { field: 'first_name', name: 'First Name' },
      { field: 'gender', name: 'Gender' },
      { field: 'date_of_birth', name: 'Date of Birth' },
      { field: 'status', name: 'Status' },
      { field: 'company', name: 'Company' },
      { field: 'date_of_joining', name: 'Date of Joining' },
      { field: 'confirmation_date', name: 'Confirmation Date' },
      { field: 'notice_days', name: 'Notice (days)' },
      { field: 'contract_end_date', name: 'Contract End Date' },
      { field: 'mobile', name: 'Mobile' },
      { field: 'personal_email', name: 'Personal Email' },
      { field: 'company_email', name: 'Company Email' },
      { field: 'emergency_contact_name', name: 'Emergency Contact Name' },
      { field: 'emergency_phone', name: 'Emergency Phone' },
      { field: 'relation', name: 'Relation' }
    ];

    for (const req of requiredFields) {
      if (!formData[req.field]) {
        alert(`Please fill in the required field: ${req.name}`);
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      // Format data: ensure empty strings become null so backend validations don't fail
      const payload = { ...formData };
      Object.keys(payload).forEach(key => {
        if (payload[key] === "") {
          payload[key] = null;
        }
      });

      payload.educational_qualifications = eduQualifications;
      payload.previous_work_experience = prevWorkExperience;
      payload.history_in_company = historyInCompany;


      const response = await axios.post(`${API_BASE_URL}/employees/`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Employee saved successfully!");
      if (location.state?.returnUrl) {
        const empName = response.data.first_name ? `${response.data.first_name} ${response.data.last_name || ''}`.trim() : (response.data.name || response.data.employee_name || response.data.id);
        navigate(location.state.returnUrl, { state: { newEmployee: empName } });
      } else {
        navigate('/employee-list');
      }
    } catch (error) {
      console.error("Error saving employee:", error);
      alert("Failed to save employee.");
    }
  };

  const tabs = [
    "Overview",
    "Joining",
    "Address & Contacts",
    "Attendance & Leaves",
    "Salary",
    "Personal Details",
    "Profile",
    "Employee Exit",
  ];

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .searchable-wrapper { position: relative; }
    .dropdown-list {
      position: absolute; top: calc(100% + 6px); left: 0; right: 0; background: #ffffff;
      border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 10px 25px rgba(15, 14, 30, 0.08);
      z-index: 100; overflow-y: auto; max-height: 250px; animation: dropdownFade 0.2s ease;
    }
    @keyframes dropdownFade {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .dropdown-item {
      padding: 10px 16px; font-size: 13.5px; color: #334155; cursor: pointer; transition: all 0.2s ease;
    }
    .dropdown-item:hover { background: #f8fafc; color: #0f172a; padding-left: 20px; }
    .emp-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .emp-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .emp-topbar-left { display: flex; align-items: center; gap: 12px; }
    .emp-topbar-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer;}
    .emp-topbar-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1c1b2e; display: flex; align-items: center; gap: 10px;}
    .emp-topbar-sub { font-size: 12px; color: #d97706; background: #fef3c7; padding: 2px 8px; border-radius: 12px; font-weight: 500; margin-left: 6px; }
    
    .emp-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .emp-btn-primary { background: #1e293b; color: #ffffff; border: 1px solid transparent; }
    .emp-btn-primary:hover { background: #0f172a; }
    .emp-btn-secondary { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; font-weight: 500; }
    .emp-btn-secondary:hover { background: #e2e8f0; }
    
    .emp-body { flex: 1; display: flex; overflow: hidden; }
    
    .emp-sidebar { width: 260px; flex-shrink: 0; background: #fcfdfe; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .emp-sidebar::-webkit-scrollbar { width: 4px; }
    .emp-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    
    .emp-avatar-block { padding: 40px 20px 20px; display: flex; justify-content: center; align-items: center; }
    .emp-avatar-box { width: 140px; height: 140px; background: #dce4ed; border-radius: 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    .emp-avatar-initials { font-family: 'Sora', sans-serif; font-size: 38px; font-weight: 800; color: #576880; line-height: 1; margin-bottom: 8px; letter-spacing: -1px; }
    .emp-avatar-name { font-size: 14px; font-weight: 500; color: #576880; text-transform: lowercase; }
    
    .emp-nav { padding: 0 20px 30px; display: flex; flex-direction: column; gap: 10px; }
    .emp-nav-link { display: flex; align-items: center; padding: 12px 16px; border-radius: 10px; font-size: 14.5px; font-weight: 500; color: #76879e; cursor: pointer; transition: all 0.2s; border: none; background: transparent; text-align: left; }
    .emp-nav-link:hover { color: #2e3a4f; background: #f1f5f9; }
    .emp-nav-link.active { background: #e8f7ee; color: #159a68; font-weight: 600; }
    
    
    .emp-meta-divider { height: 1px; background: #eef2f6; margin: 0 20px 20px; }
    
    .emp-meta-list { padding: 0 20px; display: flex; flex-direction: column; gap: 20px; }
    .emp-meta-item { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
    .emp-meta-item-left { display: flex; align-items: center; gap: 14px; font-size: 14.5px; font-weight: 600; color: #2e3b4e; }
    .emp-meta-icon { display: flex; align-items: center; color: #2e3b4e; }
    .emp-meta-icon svg { width: 18px; height: 18px; }
    
    .emp-meta-add { width: 28px; height: 28px; border-radius: 8px; background: #f0f4f8; display: flex; align-items: center; justify-content: center; color: #5c6e86; font-size: 18px; font-weight: 400; transition: all 0.15s; border: none; cursor: pointer; }
    .emp-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .emp-meta-expand { font-size: 13px; color: #475569; }

    .emp-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .emp-main::-webkit-scrollbar { width: 6px; }
    .emp-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .emp-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .emp-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .emp-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .emp-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    
    .emp-section { margin-bottom: 32px; }
    .emp-section-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; }
    
    .emp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    
    .emp-fg { display: flex; flex-direction: column; gap: 8px; }
    .emp-label { font-size: 13px; font-weight: 500; color: #64748b; }
    .emp-star { color: #ef4444; }
    .emp-input, .emp-select { height: 40px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: all 0.2s; }
    .emp-input:focus, .emp-select:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
    .emp-input.error, .emp-select.error { border-color: #fca5a5; }
    .emp-input[type="date"] { position: relative; cursor: pointer; }
    .emp-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    .emp-subtext { font-size: 12px; color: #94a3b8; margin-top: 4px; }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="emp-shell">
        {/* TOP BAR */}
        <div className="emp-topbar">
          <div className="emp-topbar-left">
            <div className="emp-topbar-icon" onClick={() => navigate(-1)}>
              <svg viewBox="0 0 24 24" style={{ width: 20, height: 20, stroke: "#64748b", fill: "none", strokeWidth: 2 }}>
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </div>
            <div className="emp-topbar-title">
              New Employee
              <span className="emp-topbar-sub">Not Saved</span>
            </div>
          </div>
          <div className="emp-topbar-right">
            <button type="button" className="emp-btn emp-btn-primary" onClick={handleSubmit}>
              Save
            </button>
          </div>
        </div>

        {/* body */}
        <div className="emp-body">
          {/* SIDEBAR */}
          <aside className="emp-sidebar">
            <div className="emp-avatar-block">
              <div className="emp-avatar-box">
                <div className="emp-avatar-initials">EMP</div>
                <div className="emp-avatar-name">New Employee</div>
              </div>
            </div>

            <div className="emp-nav">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className={`emp-nav-link ${activeSection === tab ? "active" : ""}`}
                  onClick={() => setActiveSection(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="emp-meta-divider" />

            <div className="emp-meta-list">
              {/* ASSIGNED TO */}
              <div className="emp-meta-item" onClick={() => setShowAddToDoModal(true)}>
                <div className="emp-meta-item-left">
                  <span className="emp-meta-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  Assigned To
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {assignedTo ? assignedTo.split('@')[0].substring(0, 8) + "..." : ''}
                  </span>
                  <button type="button" className="emp-meta-add" onClick={(e) => {
                    e.stopPropagation();
                    setShowAddToDoModal(true);
                  }}>
                    +
                  </button>
                </div>
              </div>


              {/* ATTACHMENTS */}
              <div key="attachments-container" className="emp-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="emp-meta-item-left">
                    <span className="emp-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                    </span>
                    Attachments
                  </div>
                  <button
                    type="button"
                    className="emp-meta-add"
                    onClick={(e) => {
                      e.stopPropagation();
                      document.getElementById('emp-attachment-upload').click();
                    }}
                  >
                    +
                  </button>
                </div>

                {/* Selected files list */}
                {pendingAttachments.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                    {pendingAttachments.map((file, index) => (
                      <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }}>{file.name}</span>
                        <button type="button" onClick={() => removePendingAttachment(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}>—</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TAGS */}
              <div key="tags-container" className="emp-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="emp-meta-item-left">
                    <span className="emp-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                    </span>
                    Tags
                  </div>
                  <button type="button" className="emp-meta-add" onClick={() => setIsTagInputOpen(v => !v)}>
                    +
                  </button>
                </div>
                {isTagInputOpen && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                      placeholder="Add a tag..."
                      autoFocus
                      style={{ flex: 1, fontSize: '12px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                    <button type="button" onClick={handleAddTag} style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '6px', background: '#099268', color: '#fff', border: 'none', cursor: 'pointer' }}>Add</button>
                  </div>
                )}
                {tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                    {tags.map(tag => (
                      <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#e0f2f1', color: '#065f46', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: 500 }}>
                        {tag}
                        <button type="button" onClick={() => handleRemoveTag(tag)} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', padding: 0, lineHeight: 1, fontWeight: 'bold', fontSize: '13px' }}>—</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* SHARE */}
              <div key="share-container" className="emp-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="emp-meta-item-left">
                    <span className="emp-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                    </span>
                    Share
                  </div>
                  <button type="button" className="emp-meta-add" onClick={() => setIsShareInputOpen(v => !v)}>
                    +
                  </button>
                </div>
                {isShareInputOpen && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <input
                      type="email"
                      value={shareInput}
                      onChange={e => setShareInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddShare(); } }}
                      placeholder="Email address..."
                      autoFocus
                      style={{ flex: 1, fontSize: '12px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                    <button type="button" onClick={handleAddShare} style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '6px', background: '#099268', color: '#fff', border: 'none', cursor: 'pointer' }}>Share</button>
                  </div>
                )}
                {shareEmails.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
                    {shareEmails.map(email => (
                      <div key={email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ color: '#475569' }}>{email}</span>
                        <button type="button" onClick={() => handleRemoveShare(email)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}>—</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

          </aside>

          {/* MAIN */}
          <main className="emp-main">
            {activeSection === "Overview" && (
              <form id="employee-form" onSubmit={handleSubmit}>
                {/* General Details Section */}
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('General')} Details </span>
                  </div>
                  <div className="emp-grid">
                    <div className="emp-fg">
                      <label className="emp-label">Series <span className="emp-star">*</span></label>
                      <select className="emp-select" name="series" value={formData.series} onChange={handleChange} required>
                        <option value="" disabled>Select Series</option>
                        {formData.series && formData.series !== "CREATE_NEW" && !namingSeriesList.includes(formData.series) && (
                          <option value={formData.series}>{formData.series}</option>
                        )}
                        {namingSeriesList.map((s, idx) => (
                          <option key={idx} value={s}>{s}</option>
                        ))}
                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Naming Series</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Gender <span className="emp-star">*</span></label>
                      <SearchableDropdown
                        options={genders.map(g => typeof g === 'string' ? g : (g.name || g.gender))}
                        value={formData.gender}
                        onChange={(val) => setFormData(prev => ({ ...prev, gender: val }))}
                        placeholder="Select Gender"
                        entityName="Gender"
                        onCreateNew={() => openSubModal('new-gender')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">First Name <span className="emp-star">*</span></label>
                      <input type="text" className="emp-input error" name="first_name" value={formData.first_name} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Date of Birth <span className="emp-star">*</span></label>
                      <input type="date" className="emp-input error" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Middle Name</label>
                      <input type="text" className="emp-input" name="middle_name" value={formData.middle_name} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Salutation</label>
                      <SearchableDropdown
                        options={salutations.map(s => typeof s === 'string' ? s : (s.name || s.salutation))}
                        value={formData.salutation}
                        onChange={(val) => setFormData(prev => ({ ...prev, salutation: val }))}
                        placeholder="Select Salutation"
                        entityName="Salutation"
                        onCreateNew={() => openSubModal('new-salutation')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Last Name</label>
                      <input type="text" className="emp-input" name="last_name" value={formData.last_name} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Status <span className="emp-star">*</span></label>
                      <select className="emp-select" name="status" value={formData.status} onChange={handleChange} required>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* {getDoctypeAlias('User')} Details Section */}
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title"> {getDoctypeAlias('User')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr' }}>
                    <div className="emp-fg" style={{ maxWidth: '50%' }}>
                      <label className="emp-label">User ID</label>
                      <SearchableDropdown
                        options={users.map(u => u.email)}
                        value={formData.user_id}
                        onChange={(val) => setFormData(prev => ({ ...prev, user_id: val }))}
                        placeholder="Select User"
                        entityName="User"
                        onCreateNew={() => navigate('/users/create')}
                      />
                      <div className="emp-subtext">System User (login) ID. If set, it will become default for all HR forms.</div>
                    </div>
                    <div>
                      {/* <button type="button" className="emp-btn emp-btn-secondary" style={{ width: 'fit-content' }}>
                        Create User
                      </button> */}
                    </div>
                  </div>
                </div>

                {/* {getDoctypeAlias('Company')} Details Section */}
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">3</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Company')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Company <span className="emp-star">*</span></label>
                      <SearchableDropdown
                        options={companies.map(c => typeof c === 'string' ? c : (c.company_name || c.name || c.company))}
                        value={formData.company}
                        onChange={(val) => setFormData(prev => ({ ...prev, company: val }))}
                        placeholder="Select Company"
                        entityName="Company"
                        onCreateNew={() => navigate('/companies/new')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Designation</label>
                      <SearchableDropdown
                        options={designations.map(d => typeof d === 'string' ? d : (d.designation_name || d.name || d.designation))}
                        value={formData.designation}
                        onChange={(val) => setFormData(prev => ({ ...prev, designation: val }))}
                        placeholder="Select Designation"
                        entityName="Designation"
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Branch</label>
                      <input type="text" className="emp-input" name="branch" value={formData.branch} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Department</label>
                      <SearchableDropdown
                        options={departments.map(d => typeof d === 'string' ? d : (d.department_name || d.name || d.department))}
                        value={formData.department}
                        onChange={(val) => setFormData(prev => ({ ...prev, department: val }))}
                        placeholder="Select Department"
                        entityName="Department"
                        onCreateNew={() => {
                          sessionStorage.setItem('empFormData', JSON.stringify(formData));
                          navigate('/departments/new', { state: { returnTo: location.pathname } });
                        }}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Reports to</label>
                      <input type="text" className="emp-input" name="reports_to" value={formData.reports_to} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Grade</label>
                      <input type="text" className="emp-input" name="grade" value={formData.grade} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Employment Type</label>
                      <input type="text" className="emp-input" name="employment_type" value={formData.employment_type} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Joining" && (
              <form id="employee-joining-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Joining')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Date of Joining <span className="emp-star">*</span></label>
                      <input type="date" className="emp-input error" name="date_of_joining" value={formData.date_of_joining} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Confirmation Date <span className="emp-star">*</span></label>
                      <input type="date" className="emp-input error" name="confirmation_date" value={formData.confirmation_date} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Notice (days) <span className="emp-star">*</span></label>
                      <input type="number" className="emp-input error" name="notice_days" value={formData.notice_days} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Job Applicant</label>
                      <input type="text" className="emp-input" name="job_applicant" value={formData.job_applicant} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Contract End Date <span className="emp-star">*</span></label>
                      <input type="date" className="emp-input error" name="contract_end_date" value={formData.contract_end_date} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Date Of Retirement</label>
                      <input type="date" className="emp-input" name="date_of_retirement" value={formData.date_of_retirement} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Offer Date</label>
                      <input type="date" className="emp-input" name="offer_date" value={formData.offer_date} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Address & Contacts" && (
              <form id="employee-address-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Contact')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Mobile <span className="emp-star">*</span></label>
                      <input type="text" className="emp-input error" name="mobile" value={formData.mobile} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Personal Email <span className="emp-star">*</span></label>
                      <input type="email" className="emp-input error" name="personal_email" value={formData.personal_email} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Prefered Contact Email</label>
                      <select className="emp-select" name="prefered_contact_email" value={formData.prefered_contact_email} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Company Email">Company Email</option>
                        <option value="Personal Email">Personal Email</option>
                      </select>
                    </div>

                    <div className="emp-fg">
                      <label className="emp-label">Personal Mobile Number</label>
                      <input type="text" className="emp-input" name="personal_mobile_number" value={formData.personal_mobile_number} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Company Email <span className="emp-star">*</span></label>
                      <input type="email" className="emp-input error" name="company_email" value={formData.company_email} onChange={handleChange} required />
                      <div className="emp-subtext">Provide Email Address registered in company</div>
                    </div>
                    {/* <div className="emp-fg" style={{ flexDirection: 'row', alignItems: 'center', marginTop: '28px', gap: '8px' }}>
                      <input type="checkbox" name="unsubscribed" checked={formData.unsubscribed} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                      <label className="emp-label" style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>Unsubscribed</label>
                    </div> */}

                    <div className="emp-fg">
                      <label className="emp-label">Reference Mobile Number</label>
                      <input type="text" className="emp-input" name="reference_mobile_number" value={formData.reference_mobile_number} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title">Address</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Current Address</label>
                      <textarea className="emp-input" name="current_address" value={formData.current_address} onChange={handleChange} style={{ minHeight: '120px', resize: 'vertical', padding: '12px' }}></textarea>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Permanent Address</label>
                      <textarea className="emp-input" name="permanent_address" value={formData.permanent_address} onChange={handleChange} style={{ minHeight: '120px', resize: 'vertical', padding: '12px' }}></textarea>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Current Address Is</label>
                      <select className="emp-select" name="current_address_is" value={formData.current_address_is} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Rented">Rented</option>
                        <option value="Owned">Owned</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Permanent Address Is</label>
                      <select className="emp-select" name="permanent_address_is" value={formData.permanent_address_is} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Rented">Rented</option>
                        <option value="Owned">Owned</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">3</div>
                    <span className="emp-card-title">Emergency Contact</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Emergency Contact Name <span className="emp-star">*</span></label>
                      <input type="text" className="emp-input error" name="emergency_contact_name" value={formData.emergency_contact_name} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Emergency Phone <span className="emp-star">*</span></label>
                      <input type="text" className="emp-input error" name="emergency_phone" value={formData.emergency_phone} onChange={handleChange} required />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Relation <span className="emp-star">*</span></label>
                      <input type="text" className="emp-input error" name="relation" value={formData.relation} onChange={handleChange} required />
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Attendance & Leaves" && (
              <form id="employee-attendance-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Attendance')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Attendance Device ID (Biometric/RF tag ID)</label>
                      <input type="text" className="emp-input" name="attendance_device_id" value={formData.attendance_device_id} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Holiday List</label>
                      <input type="text" className="emp-input" name="holiday_list" value={formData.holiday_list} onChange={handleChange} />
                      <div className="emp-subtext" style={{ marginBottom: '8px' }}>Applicable Holiday List</div>

                      <label className="emp-label">Default Shift</label>
                      <input type="text" className="emp-input" name="default_shift" value={formData.default_shift} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title">Approvers</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Expense Approver</label>
                      <SearchableDropdown
                        options={users.map(u => u.email)}
                        value={formData.expense_approver}
                        onChange={(val) => setFormData(prev => ({ ...prev, expense_approver: val }))}
                        placeholder="Select Expense Approver"
                        entityName="User"
                        onCreateNew={() => navigate('/users/create')}
                      />

                      <label className="emp-label" style={{ marginTop: '16px' }}>Leave Approver</label>
                      <SearchableDropdown
                        options={users.map(u => u.email)}
                        value={formData.leave_approver}
                        onChange={(val) => setFormData(prev => ({ ...prev, leave_approver: val }))}
                        placeholder="Select Leave Approver"
                        entityName="User"
                        onCreateNew={() => navigate('/users/create')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Shift Request Approver</label>
                      <SearchableDropdown
                        options={users.map(u => u.email)}
                        value={formData.shift_request_approver}
                        onChange={(val) => setFormData(prev => ({ ...prev, shift_request_approver: val }))}
                        placeholder="Select Shift Request Approver"
                        entityName="User"
                        onCreateNew={() => navigate('/users/create')}
                      />
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Salary" && (
              <form id="employee-salary-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Salary')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Cost to Company (CTC)</label>
                      <input type="text" className="emp-input" name="ctc" value={formData.ctc} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Payroll Cost Center</label>
                      <SearchableDropdown
                        options={costCenters.map(c => c.cost_center_name || c.costCenterName || c.name || c.id || c)}
                        value={formData.payroll_cost_center}
                        onChange={(val) => setFormData(prev => ({ ...prev, payroll_cost_center: val }))}
                        placeholder="Select Payroll Cost Center"
                        entityName="Cost Center"
                        onCreateNew={() => navigate('/cost-centers/new')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Salary Currency</label>
                      <SearchableDropdown
                        options={currencies.map(c => c.name || c.currency_name || c.id || c)}
                        value={formData.salary_currency}
                        onChange={(val) => setFormData(prev => ({ ...prev, salary_currency: val }))}
                        placeholder="Select Currency"
                        entityName="Currency"
                        onCreateNew={() => navigate('/currencies/new')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Basic Salary</label>
                      <input type="text" className="emp-input" name="basic_salary" value={formData.basic_salary} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Salary Mode</label>
                      <select className="emp-select" name="salary_mode" value={formData.salary_mode} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">HRA</label>
                      <input type="text" className="emp-input" name="hra" value={formData.hra} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Employee Advance Account</label>
                      <SearchableDropdown
                        options={accounts.map(c => c.account_name || c.name || c.account_head || c.id || c)}
                        value={formData.employee_advance_account}
                        onChange={(val) => setFormData(prev => ({ ...prev, employee_advance_account: val }))}
                        placeholder="Select Account"
                        entityName="Account"
                        onCreateNew={() => navigate('/accounts/new')}
                      />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">TA</label>
                      <input type="text" className="emp-input" name="ta" value={formData.ta} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Personal Details" && (
              <form id="employee-personal-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Personal')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Marital Status</label>
                      <select className="emp-select" name="marital_status" value={formData.marital_status} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Blood Group</label>
                      <select className="emp-select" name="blood_group" value={formData.blood_group} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="A+">A+</option>
                        <option value="O+">O+</option>
                        <option value="B+">B+</option>
                        <option value="AB+">AB+</option>
                        <option value="A-">A-</option>
                        <option value="O-">O-</option>
                        <option value="B-">B-</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Family Background</label>
                      <textarea className="emp-input" name="family_background" value={formData.family_background} onChange={handleChange} style={{ minHeight: '100px', resize: 'vertical' }}></textarea>
                      <div className="emp-subtext" style={{ marginTop: '4px' }}>Here you can maintain family details like name and occupation of parent, spouse and children</div>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label"> {getDoctypeAlias('Health')} Details </label>
                      <textarea className="emp-input" name="health_details" value={formData.health_details} onChange={handleChange} style={{ minHeight: '100px', resize: 'vertical' }}></textarea>
                      <div className="emp-subtext" style={{ marginTop: '4px' }}>Here you can maintain height, weight, allergies, medical concerns, etc</div>
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title">Health Insurance</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Health Insurance Provider</label>
                      <input type="text" className="emp-input" name="health_insurance_provider" value={formData.health_insurance_provider} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">3</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Passport')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Passport Number</label>
                      <input type="text" className="emp-input" name="passport_number" value={formData.passport_number} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Date of Issue</label>
                      <input type="date" className="emp-input" name="passport_date_of_issue" value={formData.passport_date_of_issue} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Valid Upto</label>
                      <input type="date" className="emp-input" name="passport_valid_upto" value={formData.passport_valid_upto} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Place of Issue</label>
                      <input type="text" className="emp-input" name="passport_place_of_issue" value={formData.passport_place_of_issue} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">4</div>
                    <span className="emp-card-title">Visa</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Visa Number</label>
                      <input type="text" className="emp-input" name="visa_number" value={formData.visa_number} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Visa Start Date</label>
                      <input type="date" className="emp-input" name="visa_start_date" value={formData.visa_start_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Visa Valid Upto</label>
                      <input type="date" className="emp-input" name="visa_valid_upto" value={formData.visa_valid_upto} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Visa Issuing Department</label>
                      <input type="text" className="emp-input" name="visa_issuing_department" value={formData.visa_issuing_department} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">5</div>
                    <span className="emp-card-title">Labour Card</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Labour Card Number</label>
                      <input type="text" className="emp-input" name="labour_card_number" value={formData.labour_card_number} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Labour Card Starting Date</label>
                      <input type="date" className="emp-input" name="labour_card_starting_date" value={formData.labour_card_starting_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Labour Card Valid Upto</label>
                      <input type="date" className="emp-input" name="labour_card_valid_upto" value={formData.labour_card_valid_upto} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Labour Card Issuing Department</label>
                      <input type="text" className="emp-input" name="labour_card_issuing_department" value={formData.labour_card_issuing_department} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">6</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Driving Licence')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Driving Licence Number</label>
                      <input type="text" className="emp-input" name="driving_licence_number" value={formData.driving_licence_number} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Driving Licence Issue Date</label>
                      <input type="date" className="emp-input" name="driving_licence_issue_date" value={formData.driving_licence_issue_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Driving Licence Expiry Date</label>
                      <input type="date" className="emp-input" name="driving_licence_expiry_date" value={formData.driving_licence_expiry_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Driving Licence Place Of Issue</label>
                      <input type="text" className="emp-input" name="driving_licence_place_of_issue" value={formData.driving_licence_place_of_issue} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">7</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Emirates ID')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Emirates ID</label>
                      <input type="text" className="emp-input" name="emirates_id" value={formData.emirates_id} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Emirates ID Date Of Issue</label>
                      <input type="date" className="emp-input" name="emirates_id_date_of_issue" value={formData.emirates_id_date_of_issue} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Emirates ID Valid Upto</label>
                      <input type="date" className="emp-input" name="emirates_id_valid_upto" value={formData.emirates_id_valid_upto} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Department Of Issue</label>
                      <input type="text" className="emp-input" name="emirates_id_department_of_issue" value={formData.emirates_id_department_of_issue} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">8</div>
                    <span className="emp-card-title">Proofs</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg" style={{ gap: '16px' }}>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Passport Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Visa Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Emirates ID Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Labour Card Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Driving License Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                      <div>
                        <label className="emp-label" style={{ marginBottom: '6px', display: 'block' }}>Insurance Attachment</label>
                        <button type="button" className="emp-btn emp-btn-secondary" style={{ padding: '0 12px', height: '30px', fontSize: '13px' }}>Attach</button>
                      </div>
                    </div>

                    <div className="emp-fg" style={{ gap: '16px', justifyContent: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="visa_attached" checked={formData.visa_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Visa Attached</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="emirates_id_attached" checked={formData.emirates_id_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Emirates ID Attached</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="labour_card_attached" checked={formData.labour_card_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Labour Card Attached</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="passport_attached" checked={formData.passport_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Passport Attached</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="driving_license_attached" checked={formData.driving_license_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Driving License Attached</label>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input type="checkbox" name="insurance_attached" checked={formData.insurance_attached} onChange={handleChange} style={{ width: '16px', height: '16px' }} />
                        <label className="emp-label" style={{ margin: 0 }}>Insurance Attached</label>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Profile" && (
              <form id="employee-profile-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title">Bio / Cover Letter</span>
                  </div>
                  <div className="emp-fg">
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                      <div style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ fontSize: '13px', fontWeight: '500', color: '#475569', padding: '4px 8px' }}>Normal <span style={{ marginLeft: '4px' }}>✕</span></span>
                        <div style={{ width: '1px', height: '16px', background: '#cbd5e1' }}></div>
                        <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#475569', padding: '0 4px', cursor: 'pointer' }}>B</span>
                        <span style={{ fontSize: '14px', fontStyle: 'italic', color: '#475569', padding: '0 4px', cursor: 'pointer' }}>I</span>
                        <span style={{ fontSize: '14px', textDecoration: 'underline', color: '#475569', padding: '0 4px', cursor: 'pointer' }}>U</span>
                        <span style={{ fontSize: '14px', textDecoration: 'line-through', color: '#475569', padding: '0 4px', cursor: 'pointer' }}>S</span>
                        <div style={{ width: '1px', height: '16px', background: '#cbd5e1' }}></div>
                        <span style={{ fontSize: '14px', color: '#475569', padding: '0 4px', cursor: 'pointer' }}>A ?</span>
                      </div>
                      <textarea className="emp-input" name="bio" value={formData.bio} onChange={handleChange} style={{ minHeight: '180px', border: 'none', borderRadius: 0, width: '100%', resize: 'vertical' }}></textarea>
                    </div>
                    <div className="emp-subtext" style={{ marginTop: '8px' }}>Short biography for website and other publications.</div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title">Educational Qualification</span>
                  </div>
                  <div className="emp-fg">
                    <label className="emp-label">Education</label>
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ width: '40px', padding: '10px', borderRight: '1px solid #e2e8f0' }}><input type="checkbox" /></th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>No.</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>School/University</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Qualification</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Level</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Year of Passing</th>
                            <th style={{ width: '40px', padding: '10px', textAlign: 'center' }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {eduQualifications.length === 0 ? (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                  <span>No Data</span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            eduQualifications.map((row, index) => (
                              <tr key={index}>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}><input type="checkbox" /></td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '13px', color: '#475569' }}>{index + 1}</td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.school} onChange={e => {
                                    const newRows = [...eduQualifications];
                                    newRows[index].school = e.target.value;
                                    setEduQualifications(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.qualification} onChange={e => {
                                    const newRows = [...eduQualifications];
                                    newRows[index].qualification = e.target.value;
                                    setEduQualifications(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.level} onChange={e => {
                                    const newRows = [...eduQualifications];
                                    newRows[index].level = e.target.value;
                                    setEduQualifications(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.year} onChange={e => {
                                    const newRows = [...eduQualifications];
                                    newRows[index].year = e.target.value;
                                    setEduQualifications(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                                  <button type="button" onClick={() => setEduQualifications(eduQualifications.filter((_, i) => i !== index))} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <button type="button" className="emp-btn emp-btn-secondary" onClick={() => setEduQualifications([...eduQualifications, { school: '', qualification: '', level: '', year: '' }])} style={{ padding: '0 12px', height: '32px', fontSize: '13px', border: '1px solid #cbd5e1' }}>Add Row</button>
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">3</div>
                    <span className="emp-card-title">Previous Work Experience</span>
                  </div>
                  <div className="emp-fg">
                    <label className="emp-label">External Work History</label>
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ width: '40px', padding: '10px', borderRight: '1px solid #e2e8f0' }}><input type="checkbox" /></th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>No.</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Company</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Designation</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Salary</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Address</th>
                            <th style={{ width: '40px', padding: '10px', textAlign: 'center' }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prevWorkExperience.length === 0 ? (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                  <span>No Data</span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            prevWorkExperience.map((row, index) => (
                              <tr key={index}>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}><input type="checkbox" /></td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '13px', color: '#475569' }}>{index + 1}</td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.company} onChange={e => {
                                    const newRows = [...prevWorkExperience];
                                    newRows[index].company = e.target.value;
                                    setPrevWorkExperience(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.designation} onChange={e => {
                                    const newRows = [...prevWorkExperience];
                                    newRows[index].designation = e.target.value;
                                    setPrevWorkExperience(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.salary} onChange={e => {
                                    const newRows = [...prevWorkExperience];
                                    newRows[index].salary = e.target.value;
                                    setPrevWorkExperience(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.address} onChange={e => {
                                    const newRows = [...prevWorkExperience];
                                    newRows[index].address = e.target.value;
                                    setPrevWorkExperience(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                                  <button type="button" onClick={() => setPrevWorkExperience(prevWorkExperience.filter((_, i) => i !== index))} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <button type="button" className="emp-btn emp-btn-secondary" onClick={() => setPrevWorkExperience([...prevWorkExperience, { company: '', designation: '', salary: '', address: '' }])} style={{ padding: '0 12px', height: '32px', fontSize: '13px', border: '1px solid #cbd5e1' }}>Add Row</button>
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">4</div>
                    <span className="emp-card-title">History In Company</span>
                  </div>
                  <div className="emp-fg">
                    <label className="emp-label">Internal Work History</label>
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <th style={{ width: '40px', padding: '10px', borderRight: '1px solid #e2e8f0' }}><input type="checkbox" /></th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>No.</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Branch</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Department</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>Designation</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>From Date</th>
                            <th style={{ padding: '10px', textAlign: 'left', borderRight: '1px solid #e2e8f0', color: '#64748b', fontWeight: '500' }}>To Date</th>
                            <th style={{ width: '40px', padding: '10px', textAlign: 'center' }}>✕</th>
                          </tr>
                        </thead>
                        <tbody>
                          {historyInCompany.length === 0 ? (
                            <tr>
                              <td colSpan="8" style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                  <span>No Data</span>
                                </div>
                              </td>
                            </tr>
                          ) : (
                            historyInCompany.map((row, index) => (
                              <tr key={index}>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}><input type="checkbox" /></td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '13px', color: '#475569' }}>{index + 1}</td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.branch} onChange={e => {
                                    const newRows = [...historyInCompany];
                                    newRows[index].branch = e.target.value;
                                    setHistoryInCompany(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.department} onChange={e => {
                                    const newRows = [...historyInCompany];
                                    newRows[index].department = e.target.value;
                                    setHistoryInCompany(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="text" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.designation} onChange={e => {
                                    const newRows = [...historyInCompany];
                                    newRows[index].designation = e.target.value;
                                    setHistoryInCompany(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="date" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.from_date} onChange={e => {
                                    const newRows = [...historyInCompany];
                                    newRows[index].from_date = e.target.value;
                                    setHistoryInCompany(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9' }}>
                                  <input type="date" className="emp-input" style={{ height: '30px', fontSize: '12.5px' }} value={row.to_date} onChange={e => {
                                    const newRows = [...historyInCompany];
                                    newRows[index].to_date = e.target.value;
                                    setHistoryInCompany(newRows);
                                  }} />
                                </td>
                                <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                                  <button type="button" onClick={() => setHistoryInCompany(historyInCompany.filter((_, i) => i !== index))} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <button type="button" className="emp-btn emp-btn-secondary" onClick={() => setHistoryInCompany([...historyInCompany, { branch: '', department: '', designation: '', from_date: '', to_date: '' }])} style={{ padding: '0 12px', height: '32px', fontSize: '13px', border: '1px solid #cbd5e1' }}>Add Row</button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection === "Employee Exit" && (
              <form id="employee-exit-form" onSubmit={handleSubmit}>
                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">1</div>
                    <span className="emp-card-title"> {getDoctypeAlias('Exit')} Details </span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Resignation Letter Date</label>
                      <input type="date" className="emp-input" name="resignation_letter_date" value={formData.resignation_letter_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Exit Interview Held On</label>
                      <input type="date" className="emp-input" name="exit_interview_held_on" value={formData.exit_interview_held_on} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Leave Encashed?</label>
                      <select className="emp-select" name="leave_encashed" value={formData.leave_encashed} onChange={handleChange}>
                        <option value="">Select...</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Relieving Date</label>
                      <input type="date" className="emp-input" name="relieving_date" value={formData.relieving_date} onChange={handleChange} />
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">New Workplace</label>
                      <input type="text" className="emp-input" name="new_workplace" value={formData.new_workplace} onChange={handleChange} />
                    </div>
                  </div>
                </div>

                <div className="emp-card">
                  <div className="emp-card-header">
                    <div className="emp-section-badge">2</div>
                    <span className="emp-card-title">Feedback</span>
                  </div>
                  <div className="emp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <div className="emp-fg">
                      <label className="emp-label">Reason for Leaving</label>
                      <textarea className="emp-input" name="reason_for_leaving" value={formData.reason_for_leaving} onChange={handleChange} style={{ minHeight: '150px', resize: 'vertical' }}></textarea>
                    </div>
                    <div className="emp-fg">
                      <label className="emp-label">Feedback</label>
                      <textarea className="emp-input" name="feedback" value={formData.feedback} onChange={handleChange} style={{ minHeight: '150px', resize: 'vertical' }}></textarea>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {activeSection !== "Overview" && activeSection !== "Joining" && activeSection !== "Address & Contacts" && activeSection !== "Attendance & Leaves" && activeSection !== "Salary" && activeSection !== "Personal Details" && activeSection !== "Profile" && activeSection !== "Employee Exit" && (
              <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                {activeSection} content will be here.
              </div>
            )}

            <input
              type="file"
              id="emp-attachment-upload"
              style={{ display: 'none' }}
              multiple
              onChange={handlePendingFileUpload}
            />
          </main>
        </div>
      </div>

      {showAddToDoModal && (
        <AddToDoModal
          isOpen={showAddToDoModal}
          onClose={() => setShowAddToDoModal(false)}
          onAdd={(data) => {
            console.log("Added To Do", data);
            if (data.assignedTo) {
              setAssignedTo(data.assignedTo);
              setAssignedToName(data.assignedTo.split('@')[0]);
            }
            setShowAddToDoModal(false);
          }}
        />
      )}

      {activeSubModal === 'new-gender' && (
        <div className="modal-overlay" onClick={closeSubModal} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '8px', padding: '20px', minWidth: '400px', maxHeight: '90vh', overflowY: 'auto' }}>
            <NewGenderPage
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newGender) => {
                try {
                  const token = localStorage.getItem('token');
                  const res = await axios.get(`${API_BASE_URL}/genders`, { headers: { Authorization: `Bearer ${token}` } });
                  setGenders(res.data || []);
                } catch (e) { }
                setFormData(prev => ({ ...prev, gender: newGender }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}
      {activeSubModal === 'new-salutation' && (
        <div className="modal-overlay" onClick={closeSubModal} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '8px', padding: '20px', minWidth: '400px', maxHeight: '90vh', overflowY: 'auto' }}>
            <AddSalutation
              isOpen={true}
              onClose={closeSubModal}
              onSuccess={async (newSal) => {
                try {
                  const token = localStorage.getItem('token');
                  const res = await axios.get(`${API_BASE_URL}/salutations`, { headers: { Authorization: `Bearer ${token}` } });
                  setSalutations(res.data || []);
                } catch (e) { }
                setFormData(prev => ({ ...prev, salutation: newSal }));
                closeSubModal();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CreateEmployee;





