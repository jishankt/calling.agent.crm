import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
  User, ChevronLeft, ChevronRight, Printer, MoreVertical,
  Phone, Mail, MapPin, Building2, CreditCard, Award, Briefcase,
  Hash, FileText, Users, Home, Smartphone, Globe, Calendar, Clock,
  CheckCircle2, ShieldCheck, Edit3, X, Check, Trash2, Plus,
  Activity, ChevronRight as ChevronRightIcon
} from "lucide-react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap');

  :root {
    --primary-color: #099268;
    --primary-hover: #087f5b;
    --bg-main: #f8fafc;
    --card-bg: #ffffff;
    --border-color: #e2e8f0;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --radius-md: 12px;
    --radius-lg: 16px;
  }

  .customer-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
    background: var(--bg-main);
  }

  .topbar {
    height: 72px;
    background: white;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    flex-shrink: 0;
    z-index: 100;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }

  .menu-icon {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    transition: all 0.2s;
    color: var(--text-muted);
  }

  .menu-icon:hover {
    background: #e2e8f0;
    color: var(--text-main);
  }

  .customer-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.02em;
    font-family: 'Outfit', sans-serif;
  }

  .workflow-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tb-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-main);
    transition: all 0.2s;
  }

  .tb-btn:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .tb-btn-icon {
    width: 40px;
    height: 40px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.2s;
  }

  .tb-btn-icon:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .save-btn {
    padding: 10px 28px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
  }

  .save-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }

  .save-btn:disabled {
    background: #94a3b8;
    cursor: not-allowed;
    transform: none;
  }

  .body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .avatar-box {
    padding: 32px 20px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--border-color);
  }

  .avatar-circle {
    width: 88px;
    height: 88px;
    background: linear-gradient(135deg, #099268, #0a6b50);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: 700;
    color: white;
    box-shadow: 0 10px 25px rgba(9, 146, 104, 0.2);
  }

  .customer-code {
    font-size: 11px;
    color: var(--text-muted);
    background: #f1f5f9;
    padding: 4px 12px;
    border-radius: 8px;
    font-weight: 600;
  }

  .meta-items {
    padding: 16px 0;
    flex: 1;
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 20px;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }

  .meta-row:hover {
    background: #f8fafc;
    color: var(--primary-color);
  }

  .meta-row-active {
    background: #f0fdf8;
    color: var(--primary-color);
    border-right: 3px solid var(--primary-color);
  }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .right-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
  }

  .info-card {
    background: white;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-color);
    margin-bottom: 24px;
    overflow: hidden;
  }

  .card-header {
    padding: 18px 24px;
    border-bottom: 2px solid #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .card-header h3 {
    font-family: 'Outfit', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: var(--text-main);
    margin: 0;
  }

  .card-body {
    padding: 24px;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .info-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .info-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .info-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-main);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .field-input, .field-select {
    height: 42px;
    padding: 0 14px;
    border: 1.5px solid var(--border-color);
    border-radius: 10px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    outline: none;
    width: 100%;
    transition: all 0.2s;
  }

  .field-input:focus, .field-select:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .field-textarea {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid var(--border-color);
    border-radius: 10px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    resize: vertical;
    min-height: 100px;
    outline: none;
  }

  .field-textarea:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: #f0fdf4;
    color: #16a34a;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .address-card, .contact-card {
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
  }

  .add-form {
    border: 1.5px dashed var(--primary-color);
    border-radius: 12px;
    padding: 20px;
    margin-top: 16px;
    background: #f0fdf8;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid #f1f5f9;
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1200px) {
    .info-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 768px) {
    .info-grid { grid-template-columns: 1fr; }
    .left-panel { display: none; }
    .right-area { padding: 16px; }
    .topbar { padding: 0 16px; }
  }
`;

const WORKFLOW = ["Draft", "Pending Verification", "Pending Approval", "Active", "On Hold"];
const statusColors = {
  "Draft": { bg: "#f1f5f9", color: "#475569" },
  "Pending Verification": { bg: "#fffbeb", color: "#d97706" },
  "Pending Approval": { bg: "#eff6ff", color: "#2563eb" },
  "Active": { bg: "#f0fdf4", color: "#16a34a" },
  "On Hold": { bg: "#fef2f2", color: "#dc2626" },
};

export default function CustomerDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Address tab states
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    address_type: "Billing", building_name: "", street: "",
    city: "", state: "", country: "India", postal_code: "",
    is_primary_address: false
  });

  // Contact tab states
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    first_name: "", last_name: "", designation: "",
    email_id: "", mobile_no: "", is_primary_contact: false
  });

  // Activity log states
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  useEffect(() => {
    if (activeTab === "activity") fetchActivities();
  }, [activeTab]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Customer not found");
      const data = await response.json();
      setCustomer(data);
      setEditData({
        customer_name: data.customer_name,
        mobile_no: data.mobile_no || "",
        email_id: data.email_id || "",
        customer_group: data.customer_group || "All Customer Groups",
        customer_type: data.customer_type || "Individual",
        territory: data.territory || "All Territories",
        tax_registration_no: data.tax_registration_no || "",
        tax_category: data.tax_category || "",
        price_list: data.price_list || "",
        payment_terms: data.payment_terms || "",
        credit_limit: data.credit_limit || "",
        currency: data.currency || "INR",
        loyalty_program: data.loyalty_program || "",
        loyalty_tier: data.loyalty_tier || "",
        account_manager: data.account_manager || "",
        notes: data.notes || "",
        disabled: data.disabled,
        is_frozen: data.is_frozen,
        is_internal_customer: data.is_internal_customer,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/activities/Customer/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setActivities(await res.json());
    } catch (err) {
      console.error("Failed to fetch activities", err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const updateData = {
        customer_name: editData.customer_name,
        mobile_no: editData.mobile_no,
        email_id: editData.email_id,
        customer_group: editData.customer_group,
        customer_type: editData.customer_type,
        territory: editData.territory,
        tax_registration_no: editData.tax_registration_no,
        tax_category: editData.tax_category,
        price_list: editData.price_list,
        payment_terms: editData.payment_terms,
        credit_limit: editData.credit_limit ? parseFloat(editData.credit_limit) : null,
        currency: editData.currency,
        loyalty_program: editData.loyalty_program,
        loyalty_tier: editData.loyalty_tier,
        account_manager: editData.account_manager,
        notes: editData.notes,
        disabled: editData.disabled,
        is_frozen: editData.is_frozen,
        is_internal_customer: editData.is_internal_customer
      };

      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        await fetchCustomerDetails();
        setIsEditing(false);
        setIsDirty(false);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to update");
      }
    } catch (err) {
      setError("Network error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      customer_name: customer?.customer_name,
      mobile_no: customer?.mobile_no || "",
      email_id: customer?.email_id || "",
      customer_group: customer?.customer_group || "All Customer Groups",
      customer_type: customer?.customer_type || "Individual",
      territory: customer?.territory || "All Territories",
      tax_registration_no: customer?.tax_registration_no || "",
      tax_category: customer?.tax_category || "",
      price_list: customer?.price_list || "",
      payment_terms: customer?.payment_terms || "",
      credit_limit: customer?.credit_limit || "",
      currency: customer?.currency || "INR",
      loyalty_program: customer?.loyalty_program || "",
      loyalty_tier: customer?.loyalty_tier || "",
      account_manager: customer?.account_manager || "",
      notes: customer?.notes || "",
      disabled: customer?.disabled,
      is_frozen: customer?.is_frozen,
      is_internal_customer: customer?.is_internal_customer
    });
    setIsDirty(false);
    setError("");
  };

  const handleWorkflowAdvance = async () => {
    const currentIdx = WORKFLOW.indexOf(customer?.status || "Draft");
    if (currentIdx >= WORKFLOW.length - 1) return;
    const nextStatus = WORKFLOW[currentIdx + 1];
    const token = localStorage.getItem("access_token");
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: nextStatus })
    });
    if (res.ok) fetchCustomerDetails();
  };

  const handleSaveAddress = async () => {
    if (!newAddress.building_name && !newAddress.street) {
      setError("Enter at least a building name or street");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updated = [...(customer?.addresses || []), newAddress];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ addresses: updated })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setShowAddAddress(false);
      setNewAddress({
        address_type: "Billing", building_name: "", street: "",
        city: "", state: "", country: "India", postal_code: "", is_primary_address: false
      });
    }
  };

  const handleDeleteAddress = async (idx) => {
    if (!window.confirm("Remove this address?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.addresses?.filter((_, i) => i !== idx) || [];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ addresses: updated })
    });
    if (res.ok) fetchCustomerDetails();
  };

  const handleSaveContact = async () => {
    if (!newContact.first_name) {
      setError("First name is required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updated = [...(customer?.contacts || []), newContact];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contacts: updated })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setShowAddContact(false);
      setNewContact({
        first_name: "", last_name: "", designation: "",
        email_id: "", mobile_no: "", is_primary_contact: false
      });
    }
  };

  const handleDeleteContact = async (idx) => {
    if (!window.confirm("Remove this contact?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.contacts?.filter((_, i) => i !== idx) || [];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contacts: updated })
    });
    if (res.ok) fetchCustomerDetails();
  };

  if (loading) return (
    <div className="customer-page">
      <style>{css}</style>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="customer-page">
      <style>{css}</style>
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
          <ShieldCheck size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
          <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>Error Loading Customer</h2>
          <p style={{ color: '#64748b', marginBottom: '24px' }}>{error}</p>
          <button onClick={() => navigate('/customers')} style={{ padding: '10px 24px', background: '#099268', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Back to List</button>
        </div>
      </div>
    </div>
  );

  {/* Restriction Warning Banner */ }
  {
    (customer?.is_frozen || customer?.disabled || customer?.status === "On Hold" || customer?.status === "Blacklisted") && (
      <div style={{
        background: customer?.status === "Blacklisted" ? '#fef2f2' : '#fffbeb',
        border: customer?.status === "Blacklisted" ? '1px solid #fecaca' : '1px solid #fde68a',
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        flexDirection: 'column'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShieldCheck size={22} color={customer?.status === "Blacklisted" ? "#dc2626" : "#d97706"} />
          <div>
            <div style={{
              fontWeight: 800,
              color: customer?.status === "Blacklisted" ? "#dc2626" : "#92400e",
              fontSize: 15
            }}>
              {customer?.disabled ? "⚠️ Account Disabled" :
                customer?.is_frozen ? "❄️ Account Frozen" :
                  customer?.status === "Blacklisted" ? "⛔ Account Blacklisted" :
                    "⏸️ Account On Hold"}
            </div>
            {customer?.freeze_reason && (
              <div style={{ color: customer?.status === "Blacklisted" ? "#dc2626" : "#b45309", fontSize: 13, marginTop: 4 }}>
                Reason: {customer.freeze_reason}
              </div>
            )}
            <div style={{ color: customer?.status === "Blacklisted" ? "#dc2626" : "#b45309", fontSize: 12, marginTop: 6 }}>
              {customer?.disabled ? "This customer cannot perform any transactions." :
                customer?.is_frozen ? "This customer is frozen and cannot perform transactions." :
                  "Transactions are temporarily blocked for this customer."}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const fullName = customer?.full_name || customer?.customer_name || "";
  const initials = fullName.substring(0, 2).toUpperCase();
  const statusColorsObj = statusColors[customer?.status || "Draft"] || statusColors["Draft"];
  const currentIdx = WORKFLOW.indexOf(customer?.status || "Draft");

  // Overview Tab Component
  const OverviewTab = () => (
    <>
      {/* Identity Card */}
      <div className="info-card">
        <div className="card-header">
          <div className="card-header-left">
            <ShieldCheck size={20} color="#099268" />
            <h3>Customer Identity</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Customer Name</span>
              {isEditing ? (
                <input className="field-input" value={editData.customer_name} onChange={e => handleChange('customer_name', e.target.value)} />
              ) : (
                <span className="info-value">{customer?.customer_name}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Customer Type</span>
              {isEditing ? (
                <select className="field-select" value={editData.customer_type} onChange={e => handleChange('customer_type', e.target.value)}>
                  <option value="Individual">Individual</option>
                  <option value="Company">Company</option>
                  <option value="Government">Government</option>
                  <option value="Non-Profit">Non-Profit</option>
                </select>
              ) : (
                <span className="info-value">{customer?.customer_type || 'Individual'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Customer Group</span>
              {isEditing ? (
                <input className="field-input" value={editData.customer_group} onChange={e => handleChange('customer_group', e.target.value)} />
              ) : (
                <span className="info-value">{customer?.customer_group || 'All Customer Groups'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Territory</span>
              {isEditing ? (
                <input className="field-input" value={editData.territory} onChange={e => handleChange('territory', e.target.value)} />
              ) : (
                <span className="info-value">{customer?.territory || 'All Territories'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Status</span>
              <span className="status-badge">
                <CheckCircle2 size={14} />
                {customer?.disabled ? 'Disabled' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Information Card */}
      <div className="info-card">
        <div className="card-header">
          <div className="card-header-left">
            <Smartphone size={20} color="#099268" />
            <h3>Contact Information</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Mobile Number</span>
              {isEditing ? (
                <input className="field-input" value={editData.mobile_no} onChange={e => handleChange('mobile_no', e.target.value)} placeholder="+91 XXXXXXXXXX" />
              ) : (
                <span className="info-value"><Phone size={14} color="#64748b" /> {customer?.mobile_no || '—'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Email ID</span>
              {isEditing ? (
                <input className="field-input" value={editData.email_id} onChange={e => handleChange('email_id', e.target.value)} placeholder="customer@example.com" />
              ) : (
                <span className="info-value"><Mail size={14} color="#64748b" /> {customer?.email_id || '—'}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Financial Settings Card */}
      <div className="info-card">
        <div className="card-header">
          <div className="card-header-left">
            <CreditCard size={20} color="#099268" />
            <h3>Financial Settings</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Currency</span>
              {isEditing ? (
                <select className="field-select" value={editData.currency} onChange={e => handleChange('currency', e.target.value)}>
                  <option value="INR">INR - Indian Rupee</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="AED">AED - UAE Dirham</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              ) : (
                <span className="info-value">{customer?.currency || 'INR'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Credit Limit</span>
              {isEditing ? (
                <input className="field-input" type="number" value={editData.credit_limit} onChange={e => handleChange('credit_limit', e.target.value)} placeholder="0.00" />
              ) : (
                <span className="info-value">
                  {customer?.credit_limit ? `${customer?.currency || 'INR'} ${parseFloat(customer.credit_limit).toLocaleString()}` : '—'}
                </span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Tax ID / TRN</span>
              {isEditing ? (
                <input className="field-input" value={editData.tax_registration_no} onChange={e => handleChange('tax_registration_no', e.target.value)} />
              ) : (
                <span className="info-value">{customer?.tax_registration_no || '—'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Tax Category</span>
              {isEditing ? (
                <select className="field-select" value={editData.tax_category} onChange={e => handleChange('tax_category', e.target.value)}>
                  <option value="">Select</option>
                  <option value="GST">GST</option>
                  <option value="VAT">VAT</option>
                  <option value="Income Tax">Income Tax</option>
                  <option value="None">None</option>
                </select>
              ) : (
                <span className="info-value">{customer?.tax_category || '—'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Price List</span>
              {isEditing ? (
                <select className="field-select" value={editData.price_list} onChange={e => handleChange('price_list', e.target.value)}>
                  <option value="">Select</option>
                  <option value="Standard">Standard</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Retail">Retail</option>
                  <option value="Premium">Premium</option>
                </select>
              ) : (
                <span className="info-value">{customer?.price_list || 'Standard'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Payment Terms</span>
              {isEditing ? (
                <select className="field-select" value={editData.payment_terms} onChange={e => handleChange('payment_terms', e.target.value)}>
                  <option value="">Select</option>
                  <option value="Net 15">Net 15</option>
                  <option value="Net 30">Net 30</option>
                  <option value="Net 60">Net 60</option>
                  <option value="COD">COD</option>
                  <option value="Advance">Advance</option>
                  <option value="Upon Delivery">Upon Delivery</option>
                </select>
              ) : (
                <span className="info-value">{customer?.payment_terms || '—'}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Loyalty & Management Card */}
      <div className="info-card">
        <div className="card-header">
          <div className="card-header-left">
            <Award size={20} color="#099268" />
            <h3>Loyalty & Management</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Loyalty Program</span>
              {isEditing ? (
                <select className="field-select" value={editData.loyalty_program} onChange={e => handleChange('loyalty_program', e.target.value)}>
                  <option value="">None</option>
                  <option value="Gold">Gold</option>
                  <option value="Silver">Silver</option>
                  <option value="Bronze">Bronze</option>
                  <option value="Platinum">Platinum</option>
                </select>
              ) : (
                <span className="info-value">{customer?.loyalty_program || 'None'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Loyalty Tier</span>
              {isEditing ? (
                <select className="field-select" value={editData.loyalty_tier} onChange={e => handleChange('loyalty_tier', e.target.value)}>
                  <option value="">Select</option>
                  <option value="Basic">Basic</option>
                  <option value="Silver">Silver</option>
                  <option value="Gold">Gold</option>
                  <option value="Platinum">Platinum</option>
                </select>
              ) : (
                <span className="info-value">{customer?.loyalty_tier || '—'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Account Manager</span>
              {isEditing ? (
                <input className="field-input" value={editData.account_manager} onChange={e => handleChange('account_manager', e.target.value)} />
              ) : (
                <span className="info-value">{customer?.account_manager || '—'}</span>
              )}
            </div>
            <div className="info-field">
              <span className="info-label">Internal Customer</span>
              <span className="info-value">
                <span style={{ background: customer?.is_internal_customer ? '#e0e7ff' : '#f1f5f9', color: customer?.is_internal_customer ? '#4338ca' : '#64748b', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}>
                  {customer?.is_internal_customer ? 'Yes' : 'No'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Card */}
      {customer?.notes && (
        <div className="info-card">
          <div className="card-header">
            <div className="card-header-left">
              <FileText size={20} color="#099268" />
              <h3>Additional Notes</h3>
            </div>
          </div>
          <div className="card-body">
            {isEditing ? (
              <textarea className="field-textarea" value={editData.notes} onChange={e => handleChange('notes', e.target.value)} rows={4} />
            ) : (
              <div style={{ color: '#64748b', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{customer?.notes}</div>
            )}
          </div>
        </div>
      )}
    </>
  );

  // Addresses Tab Component
  const AddressesTab = () => (
    <div className="info-card">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <div className="card-header-left">
          <MapPin size={20} color="#099268" />
          <h3>Addresses</h3>
        </div>
        <button onClick={() => setShowAddAddress(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={14} /> Add Address
        </button>
      </div>
      <div className="card-body">
        {customer?.addresses?.length === 0 && (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>No addresses added yet.</div>
        )}
        {customer?.addresses?.map((addr, idx) => (
          <div key={idx} className="address-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ background: '#f0fdf8', color: '#099268', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{addr.address_type}</span>
              <button onClick={() => handleDeleteAddress(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><Trash2 size={14} /></button>
            </div>
            <div className="info-grid">
              {[['Building', addr.building_name], ['Street', addr.street], ['City', addr.city], ['State', addr.state], ['Country', addr.country], ['Postal Code', addr.postal_code]].map(([label, value]) => (
                <div key={label} className="info-field">
                  <span className="info-label">{label}</span>
                  <span className="info-value">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {showAddAddress && (
          <div className="add-form">
            <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>New Address</div>
            <div className="info-grid">
              <div className="info-field">
                <span className="info-label">Type</span>
                <select className="field-select" value={newAddress.address_type} onChange={e => setNewAddress({ ...newAddress, address_type: e.target.value })}>
                  <option>Billing</option><option>Shipping</option><option>Office</option><option>Home</option>
                </select>
              </div>
              {[['building_name', 'Building Name'], ['street', 'Street'], ['city', 'City'], ['state', 'State'], ['postal_code', 'Postal Code']].map(([field, label]) => (
                <div key={field} className="info-field">
                  <span className="info-label">{label}</span>
                  <input className="field-input" value={newAddress[field]} onChange={e => setNewAddress({ ...newAddress, [field]: e.target.value })} placeholder={label} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowAddAddress(false)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={handleSaveAddress} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Save Address</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Contacts Tab Component
  const ContactsTab = () => (
    <div className="info-card">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <div className="card-header-left">
          <Users size={20} color="#099268" />
          <h3>Contact Persons</h3>
        </div>
        <button onClick={() => setShowAddContact(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={14} /> Add Contact
        </button>
      </div>
      <div className="card-body">
        {customer?.contacts?.length === 0 && (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>No contacts added yet.</div>
        )}
        {customer?.contacts?.map((contact, idx) => (
          <div key={idx} className="contact-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ background: contact.is_primary_contact ? '#f0fdf8' : '#f1f5f9', color: contact.is_primary_contact ? '#099268' : '#475569', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                {contact.is_primary_contact ? 'Primary Contact' : 'Contact'}
              </span>
              <button onClick={() => handleDeleteContact(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><Trash2 size={14} /></button>
            </div>
            <div className="info-grid">
              {[['First Name', contact.first_name], ['Last Name', contact.last_name], ['Designation', contact.designation], ['Email', contact.email_id], ['Mobile', contact.mobile_no]].map(([label, value]) => (
                <div key={label} className="info-field">
                  <span className="info-label">{label}</span>
                  <span className="info-value">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {showAddContact && (
          <div className="add-form">
            <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>New Contact Person</div>
            <div className="info-grid">
              {[['first_name', 'First Name *'], ['last_name', 'Last Name'], ['designation', 'Designation'], ['email_id', 'Email'], ['mobile_no', 'Mobile']].map(([field, label]) => (
                <div key={field} className="info-field">
                  <span className="info-label">{label}</span>
                  <input className="field-input" value={newContact[field]} onChange={e => setNewContact({ ...newContact, [field]: e.target.value })} placeholder={label} />
                </div>
              ))}
              <div className="info-field">
                <span className="info-label">Primary Contact</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={newContact.is_primary_contact} onChange={e => setNewContact({ ...newContact, is_primary_contact: e.target.checked })} />
                  <span>Set as primary contact</span>
                </label>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowAddContact(false)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={handleSaveContact} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Save Contact</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Activity Tab Component
  const ActivityTab = () => (
    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <Activity size={20} color="#099268" />
          <h3>Activity Log</h3>
        </div>
      </div>
      <div className="card-body">
        {activitiesLoading && <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>}
        {!activitiesLoading && activities.length === 0 && (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: 32 }}>No activity recorded yet.</div>
        )}
        {activities.map((a, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: idx < activities.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f0fdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Clock size={16} color="#099268" />
            </div>
            <div>
              <div style={{ fontSize: 14, color: '#1e293b' }}>
                <strong>{a.user_email}</strong> {a.description}
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                {a.created_at ? new Date(a.created_at).toLocaleString() : '—'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Documents Tab Component (placeholder)
  const DocumentsTab = () => (
    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <FileText size={20} color="#099268" />
          <h3>Documents & KYC</h3>
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={14} /> Upload Document
        </button>
      </div>
      <div className="card-body">
        <div style={{ color: '#94a3b8', textAlign: 'center', padding: '48px 0' }}>
          Document upload feature coming soon.
        </div>
      </div>
    </div>
  );

  return (
    <div className="customer-page">
      <style>{css}</style>

      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-left">
          <button className="menu-icon" onClick={() => navigate('/customers')}>
            <ChevronLeft size={20} />
          </button>
          <span className="customer-title">{fullName}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="workflow-badge" style={{ background: statusColorsObj.bg, color: statusColorsObj.color }}>
              {customer?.status || 'Draft'}
            </span>
            {currentIdx < WORKFLOW.length - 1 && (
              <button onClick={handleWorkflowAdvance} style={{ fontSize: 12, fontWeight: 600, padding: '4px 12px', background: 'white', border: '1px solid #e2e8f0', borderRadius: 20, cursor: 'pointer', color: '#475569' }}>
                → {WORKFLOW[currentIdx + 1]}
              </button>
            )}
          </div>
          {isDirty && <span style={{ fontSize: '12px', color: '#d97706', background: '#fffbeb', padding: '4px 12px', borderRadius: '20px', fontWeight: 600 }}>Unsaved Changes</span>}
        </div>
        <div className="topbar-right">
          <button className="tb-btn-icon" onClick={() => navigate('/customers')}><ChevronLeft size={18} /></button>
          <button className="tb-btn-icon" onClick={() => window.print()}><Printer size={18} /></button>
          <button className="tb-btn-icon"><MoreVertical size={18} /></button>
          {!isEditing ? (
            <button className="save-btn" onClick={() => setIsEditing(true)} style={{ background: '#f1f5f9', color: '#1e293b', boxShadow: 'none' }}>
              <Edit3 size={16} /> Edit
            </button>
          ) : (
            <>
              <button className="tb-btn" onClick={handleCancel} style={{ background: 'white' }}>
                <X size={16} /> Cancel
              </button>
              <button className="save-btn" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : <><Check size={16} /> Save Changes</>}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="body-wrap">
        {/* Left Panel - Navigation */}
        <div className="left-panel">
          <div className="avatar-box">
            <div className="avatar-circle">{initials || <User size={36} />}</div>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{fullName}</h2>
            <span className="customer-code">Code: {customer?.customer_code || `#${id?.substring(0, 8)}`}</span>
          </div>

          <div className="meta-items">
            {[
              { id: "overview", icon: <User size={16} />, label: "Overview" },
              { id: "addresses", icon: <MapPin size={16} />, label: "Addresses" },
              { id: "contacts", icon: <Users size={16} />, label: "Contacts" },
              { id: "documents", icon: <FileText size={16} />, label: "Documents" },
              { id: "activity", icon: <Activity size={16} />, label: "Activity" },
            ].map(tab => (
              <div key={tab.id} className={`meta-row ${activeTab === tab.id ? "meta-row-active" : ""}`} onClick={() => setActiveTab(tab.id)}>
                <div className="meta-row-left">{tab.icon}<span>{tab.label}</span></div>
                <ChevronRightIcon size={14} />
              </div>
            ))}
          </div>

          <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>Created</div>
            <div style={{ fontSize: '12px', fontWeight: 500 }}>{customer?.created_at ? new Date(customer.created_at).toLocaleDateString() : '—'}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '12px', marginBottom: '8px' }}>Last Updated</div>
            <div style={{ fontSize: '12px', fontWeight: 500 }}>{customer?.updated_at ? new Date(customer.updated_at).toLocaleDateString() : '—'}</div>
          </div>
        </div>

        {/* Right Content Area - Tab Content */}
        <div className="right-area">
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "addresses" && <AddressesTab />}
          {activeTab === "contacts" && <ContactsTab />}
          {activeTab === "documents" && <DocumentsTab />}
          {activeTab === "activity" && <ActivityTab />}
        </div>
      </div>
    </div>
  );
}