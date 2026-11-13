import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
  User, ChevronLeft, ChevronRight, Printer, MoreVertical,
  Phone, Mail, MapPin, Building2, CreditCard, Award, Briefcase,
  Hash, FileText, Users, Home, Smartphone, Globe, Calendar, Clock,
  CheckCircle2, ShieldCheck, Edit3, X, Check, Trash2, Plus,
  Activity, ChevronRight as ChevronRightIcon, Eye, Download,
  TrendingUp, DollarSign, Package, MessageCircle, AlertCircle,
  ChevronDown, Paperclip, Tag, Share2, Heart, MessageSquare,
  Building
} from "lucide-react";

// Import all necessary modal components
import SearchableSelect from "../common/SearchableSelect";
import RecordSidebar from "../common/RecordSidebar";
import NewSourcePage from "../subModals/NewSourcePage";
import NewTerritoryPage from "../territory/NewTerritoryPage";
import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import AddSalutation from "../subModals/AddSalutation";
import NewGenderPage from "../subModals/NewGenderPage";
import CustomerGroupModal from "../customer/CustomerGroupModal";
import TaxCategoryModal from "../tax/TaxCategoryModal";
import CampaignModal from "../campaign/CampaignModal";
import GlobalAddressSection from "../common/GlobalAddressSection";
import AddressModal from "../addressList/AddressModal";
import CreateContact from "../contact/CreateContact";
import PaymentTermsTemplateModal from "../modeOfPayment/PaymentTermsTemplateModal";
import SalesStageModal from "../salesStage/SalesStageModal";
import PriceListModal from "../priceList/PriceListModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { usePermissions } from "../../hooks/usePermissions";
import DynamicCustomField from "../common/DynamicCustomField";
import { Settings } from "lucide-react";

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

  .not-saved-badge {
    font-size: 12px;
    color: #d97706;
    background: #fffbeb;
    border: 1px solid #fef3c7;
    border-radius: 20px;
    padding: 4px 12px;
    font-weight: 600;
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
    transition: all 0.2s;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .meta-add {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    color: var(--text-muted);
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    transition: all 0.2s;
  }

  .meta-add:hover {
    background: var(--primary-color);
    color: white;
  }

  .meta-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 8px 20px;
  }

  .meta-footer {
    padding: 20px;
    background: #f8fafc;
    border-top: 1px solid var(--border-color);
  }

  .follow-btn {
    width: 100%;
    margin-top: 16px;
    padding: 10px;
    background: white;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    font-size: 13px;
    font-weight: 700;
    color: var(--text-main);
    cursor: pointer;
    transition: all 0.2s;
  }

  .follow-btn:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .right-area {
    flex: 1;
    overflow-y: auto;
    padding: 0;
    background: var(--bg-main);
  }

  .tabs-bar {
    background: rgba(255, 255, 255, 0.8);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border-color);
    padding: 0 40px;
    display: flex;
    gap: 8px;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .tab {
    padding: 20px 24px;
    font-size: 14px;
    font-weight: 600;
    color: var(--text-muted);
    cursor: pointer;
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    transition: all 0.2s;
  }
  .tab:hover { color: var(--text-main); }
  .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }

  .form-content {
    padding: 32px 40px 24px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .info-card {
    background: white;
    border-radius: 16px;
    border: 1px solid var(--border-color);
    overflow: visible;
    position: relative;
  }
  .info-card:focus-within {
    z-index: 100;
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
    position: relative;
  }
  .info-field:focus-within {
    z-index: 1000;
  }

  .info-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.8px;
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

  .field-input-wrapper {
    position: relative;
    z-index: 5;
  }
  .field-input-wrapper:focus-within {
    z-index: 1000;
  }
  .so-select-wrapper {
    position: relative;
    z-index: 5;
  }
  .so-select-wrapper:focus-within {
    z-index: 50;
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

  .address-card, .contact-card, .bank-card {
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
  }

  .add-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: #099268;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .add-btn:hover {
    background: #087f5b;
    transform: translateY(-1px);
  }

  .empty-state {
    text-align: center;
    padding: 48px 0;
    color: #94a3b8;
    font-style: italic;
  }

  .card-header-mini {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e2e8f0;
  }

  .badge {
    background: #f0fdf8;
    color: #099268;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .action-buttons {
    display: flex;
    gap: 8px;
  }

  .action-buttons button {
    background: none;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    padding: 4px;
    border-radius: 6px;
    transition: all 0.2s;
  }

  .action-buttons button:hover {
    background: #f1f5f9;
    color: #099268;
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

  .dropdown-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    max-height: 280px;
    overflow-y: auto;
    z-index: 99999;
    margin-top: 4px;
  }

  .dropdown-item {
    padding: 12px 18px;
    cursor: pointer;
    font-size: 14px;
    border-bottom: 1px solid #f1f5f9;
    transition: all 0.15s;
  }

  .dropdown-item:hover {
    background: #f8fafc;
    color: #099268;
  }

  .sub-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 14, 30, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    backdrop-filter: blur(4px);
  }

  .add-form {
    margin-top: 16px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
  }
  .add-form-title {
    font-size: 14px;
    font-weight: 700;
    color: #099268;
    margin-bottom: 16px;
    font-family: 'Sora', sans-serif;
  }
  .add-form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
    margin-bottom: 20px;
  }
  .add-form-actions {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
  .add-form-btn {
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    font-family: 'DM Sans', sans-serif;
  }
  .add-form-btn-primary {
    background: #099268;
    color: white;
  }
  .add-form-btn-primary:hover {
    background: #087f5b;
    transform: translateY(-1px);
  }
  .add-form-btn-secondary {
    background: #ffffff;
    border: 1.5px solid #e2e8f0;
    color: #475569;
  }
  .add-form-btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
  }
    .status-badge-small {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}
.status-badge-small.verified {
  background: #dcfce7;
  color: #16a34a;
}
.status-badge-small.pending {
  background: #fef3c7;
  color: #d97706;
}
.status-badge-small.rejected {
  background: #fee2e2;
  color: #dc2626;
}
  .customer-checkbox-group {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 8px;
  }
  .customer-checkbox {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    padding: 8px 12px;
    background: #faf9fd;
    border-radius: 10px;
    border: 1.5px solid #e2e8f0;
    transition: all 0.15s;
  }
  .customer-checkbox:hover {
    background: #f5f4fb;
    border-color: #099268;
  }
  .customer-checkbox input {
    width: 16px;
    height: 16px;
    accent-color: #099268;
    cursor: pointer;
  }
  .child-table-container {
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
  }
  .child-table {
    width: 100%;
    border-collapse: collapse;
  }
  .child-table th {
    padding: 12px 16px;
    background: #f8fafc;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #e2e8f0;
  }
  .child-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: #1c1b2e;
    border-bottom: 1px solid #f1f5f9;
  }
  .child-table tr:last-child td {
    border-bottom: none;
  }
  .child-table-actions {
    display: flex;
    gap: 8px;
  }
  .child-btn {
    padding: 4px 8px;
    border-radius: 6px;
    border: none;
    background: transparent;
    cursor: pointer;
    transition: all 0.15s;
    color: #94a3b8;
  }
  .child-btn:hover {
    background: #f1f5f9;
    color: #099268;
  }
  .child-btn-delete:hover {
    background: #fef2f2;
    color: #e11d48;
  }
  .add-row-btn {
    margin-top: 16px;
    padding: 10px 18px;
    background: #ffffff;
    border: 1.5px dashed #099268;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    color: #099268;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s ease;
  }
  .add-row-btn:hover {
    background: #ecfdf5;
    border-color: #087f5b;
    color: #087f5b;
    transform: translateY(-1px);
  }

  @media (max-width: 1200px) {
    .info-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 768px) {
    .info-grid { grid-template-columns: 1fr; }
    .left-panel { display: none; }
    .right-area { padding: 0; }
    .topbar { padding: 0 16px; }
    .tabs-bar { padding: 0 16px; overflow-x: auto; }
    .form-content { padding: 20px; }
    .add-form-grid { grid-template-columns: 1fr; }
  }
`;

const statusColors = {
  "Draft": { bg: "#f1f5f9", color: "#475569" },
  "Pending Verification": { bg: "#fffbeb", color: "#d97706" },
  "Pending Approval": { bg: "#eff6ff", color: "#2563eb" },
  "Active": { bg: "#f0fdf4", color: "#16a34a" },
  "On Hold": { bg: "#fef2f2", color: "#dc2626" },
  "Blacklisted": { bg: "#fef2f2", color: "#991b1b" },
};

const SECTIONS = ['Details', 'Addresses', 'Contacts', 'Documents', 'Bank Accounts', 'Activity'];

function AdvancedSearchModal({ title, options, onSelect, onClose }) {
  const [pattern, setPattern] = useState("");

  const filtered = (options || []).filter(opt => {
    if (!pattern.trim()) return true;
    const p = pattern.toLowerCase();
    const clean = p.replace(/%/g, "");
    const isStart = p.startsWith("%");
    const isEnd = p.endsWith("%");
    const s = opt.toString().toLowerCase();
    if (isStart && isEnd) return s.includes(clean);
    if (isStart) return s.endsWith(clean);
    if (isEnd) return s.startsWith(clean);
    return s.includes(clean);
  });

  return (
    <div className="sub-modal-overlay" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: 20, width: 600,
        maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
        display: "flex", flexDirection: "column",
        boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
        }}>
          <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 600 }}>
            Advanced Search — {title}
          </h4>
          <button onClick={onClose} style={{
            background: "none", border: "none",
            fontSize: 24, cursor: "pointer", color: "#64748b"
          }}>—</button>
        </div>
        <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{
              fontSize: 12, fontWeight: 600, color: "#475569",
              textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
            }}>
              Search Pattern (use % for wildcard)
            </label>
            <input
              autoFocus
              type="text"
              className="field-input"
              value={pattern}
              onChange={e => setPattern(e.target.value)}
              placeholder="Examples: Tech%, %Corp, %Solutions%"
            />
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
              Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
            </div>
          </div>
          <div style={{
            flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
            borderRadius: 12, marginBottom: 16
          }}>
            {filtered.length > 0 ? filtered.map(opt => (
              <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                style={{
                  padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                  fontSize: 14, transition: "background 0.15s"
                }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "white"}
              >
                {opt}
              </div>
            )) : (
              <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                No results found
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button onClick={onClose} style={{
              padding: "10px 24px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              background: "white",
              border: "1.5px solid #e2e8f0",
              color: "#475569",
              cursor: "pointer"
            }}>Cancel</button>
            <button onClick={onClose} style={{
              padding: "10px 24px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: 600,
              background: "#099268",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerDetailScreen() {
  const companyCurrency = useCompanyCurrency();
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSubModal = searchParams.get('modal');
  const activeAdvSearch = searchParams.get('adv_search');

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { hasPermission, loaded: permissionsLoaded } = usePermissions();
  const canEditCustomer = permissionsLoaded && hasPermission("Customer", "write");
  const canDeleteCustomer = permissionsLoaded && hasPermission("Customer", "delete");
  const [form, setForm] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState("Details");
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const customerCustom = useDocTypeCustomization("Customer", {
    custom_fields: customer?.custom_fields
  });
  const {
    getFieldProperty,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly: rawIsFieldReadOnly,
    getFieldValue,
    setFieldValue,
    prepareCustomFieldsForSave,
    getSectionCustomFields,
    getCustomSections
  } = customerCustom;

  // Combine permission write check with field-level customization rules
  const isFieldReadOnly = useCallback(
    (fieldname) => {
      if (permissionsLoaded && !canEditCustomer) return true;
      return typeof rawIsFieldReadOnly === "function" ? rawIsFieldReadOnly(fieldname) : false;
    },
    [permissionsLoaded, canEditCustomer, rawIsFieldReadOnly]
  );

  const customSections = getCustomSections();
  const assignedFieldnames = useMemo(() => {
    const set = new Set();
    ['organization', 'main', 'contact', 'address', 'tax', 'financial', 'crm', 'sales', 'documents', 'internal', 'controls'].forEach(k => {
      (getSectionCustomFields(k) || []).forEach(f => set.add(f.fieldname));
    });
    (customSections || []).forEach(sec => {
      (getSectionCustomFields(sec.key) || []).forEach(f => set.add(f.fieldname));
      if (sec.label) (getSectionCustomFields(sec.label) || []).forEach(f => set.add(f.fieldname));
    });
    return set;
  }, [getSectionCustomFields, customSections]);

  const unassignedCustomFields = useMemo(() => {
    return (customerCustom.customFields || []).filter(f => !assignedFieldnames.has(f.fieldname) && !f.hidden);
  }, [customerCustom.customFields, assignedFieldnames]);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [showActionDropdown, setShowActionDropdown] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [currencyLocked, setCurrencyLocked] = useState(false);

  // Bank Account states (inline editing like Customer Modal)
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);
  const [editingBankIndex, setEditingBankIndex] = useState(null);
  const [editingBank, setEditingBank] = useState(null);
  const [newBankAccount, setNewBankAccount] = useState({
    bank_name: "",
    branch_name: "",
    account_name: "",
    account_number: "",
    iban: "",
    swift_code: "",
    currency: "",
    is_primary_account: false
  });

  // Data for searchable dropdowns
  const [salutationsData, setSalutationsData] = useState([]);
  const [gendersData, setGendersData] = useState([]);
  const [territoriesData, setTerritoriesData] = useState([]);
  const [customerGroupsData, setCustomerGroupsData] = useState([]);
  const [taxCategoriesData, setTaxCategoriesData] = useState([]);
  const [currenciesData, setCurrenciesData] = useState([]);
  const [priceListsData, setPriceListsData] = useState([]);
  const [paymentTermsTemplatesData, setPaymentTermsTemplatesData] = useState([]);
  const [salesStagesData, setSalesStagesData] = useState([]);
  const [sourcesData, setSourcesData] = useState([]);
  const [campaignsData, setCampaignsData] = useState([]);
  const [genderIdMap, setGenderIdMap] = useState({});
  const [linkedAddressesData, setLinkedAddressesData] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // Modal states for linked items
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [editingContact, setEditingContact] = useState(null);
  const [editingContactIndex, setEditingContactIndex] = useState(null);
  const [linkedContactsData, setLinkedContactsData] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  // Document states
  const [editingDocIndex, setEditingDocIndex] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);

  // URL Helper Functions
  const openSubModal = (modalName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('modal', modalName);
    setSearchParams(newParams);
  };

  const openAdvSearch = (entityName) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('adv_search', entityName);
    setSearchParams(newParams);
  };

  const closeSubModal = () => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('modal');
    newParams.delete('adv_search');
    setSearchParams(newParams, { replace: true });
  };

  const saveModalState = () => {
    sessionStorage.setItem('customerDetailFormData', JSON.stringify(form));
    sessionStorage.setItem('customerDetailIsOpen', 'true');
    sessionStorage.setItem('navigatingFromCustomerDetail', 'true');
  };

  // Fetch functions
  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64));
      setCurrentUserEmail(decoded.sub || decoded.email || "");
    } catch (error) {
      console.error("Failed to get user from token:", error);
    }
  };

  const fetchLinkedAddresses = async (token) => {
    setLoadingAddresses(true);
    try {
      const response = await fetch(`${API_BASE_URL}/addresses/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLinkedAddressesData(Array.isArray(data) ? data : (data.data || []));
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const fetchLinkedContacts = async (token) => {
    setLoadingContacts(true);
    try {
      const response = await fetch(`${API_BASE_URL}/contacts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        setLinkedContactsData(result.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  const fetchSalutations = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/salutations/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalutationsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchGenders = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/genders/details`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setGendersData(data);
        const idMap = {};
        data.forEach(g => { idMap[g.name] = g.id; });
        setGenderIdMap(idMap);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTerritories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTerritoriesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCustomerGroups = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/customer-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCustomerGroupsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTaxCategoriesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCurrenciesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPriceListsData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchPaymentTermsTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/payment-terms-templates?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTermsTemplatesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchSalesStages = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sales-stages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSalesStagesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchSources = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/sources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSourcesData(data);
      }
    } catch (err) { console.error(err); }
  };

  const fetchCampaigns = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/campaigns`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCampaignsData(data);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    fetchCustomerDetails();
    fetchActivities();
    fetchCurrentUser();
    fetchSalutations();
    fetchGenders();
    fetchTerritories();
    fetchCustomerGroups();
    fetchTaxCategories();
    fetchCurrencies();
    fetchPriceLists();
    fetchPaymentTermsTemplates();
    fetchSalesStages();
    fetchSources();
    fetchCampaigns();
    fetchLinkedAddresses(token);
    fetchLinkedContacts(token);
  }, [id]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (response.status === 403) {
          throw new Error(errData.detail || "You do not have permission to view this customer.");
        }
        throw new Error(errData.detail || "Customer not found");
      }
      const data = await response.json();
      setCustomer(data);
      setForm({
        customer_name: data.customer_name || "",
        customer_type: data.customer_type || "Individual",
        customer_group: data.customer_group || "",
        territory: data.territory || "All Territories",
        salutation: data.salutation || "",
        gender: data.gender || "",
        customer_since: data.customer_since?.split('T')[0] || new Date().toISOString().split('T')[0],
        mobile_no: data.mobile_no || "",
        email_id: data.email_id || "",
        phone_no: data.phone_no || "",
        whatsapp_no: data.whatsapp_no || "",
        website: data.website || "",
        tax_registration_no: data.tax_registration_no || "",
        tax_category: data.tax_category || "",
        trade_license_no: data.trade_license_no || "",
        trade_license_issued: data.trade_license_issued || "",
        trade_license_expiry: data.trade_license_expiry || "",
        currency: data.currency || companyCurrency || localStorage.getItem("company_currency") || "INR",
        credit_limit: data.credit_limit || "",
        payment_terms: data.payment_terms || data.payment_terms_template || "",
        price_list: data.price_list || "Standard",
        is_tax_payer: data.is_tax_payer !== false,
        lead_source: data.lead_source || "",
        sales_person: data.sales_person || "",
        account_manager: data.account_manager || "",
        campaign: data.campaign || "",
        sales_stage: data.sales_stage || "",
        annual_revenue: data.annual_revenue || "",
        employee_count: data.employee_count || "",
        notes: data.notes || "",
        disabled: data.disabled || false,
        is_frozen: data.is_frozen || false,
        freeze_reason: data.freeze_reason || "",
        tags: data.tags || "",
        primary_address_text: data.primary_address_text || "",
        primary_contact_id: data.primary_contact_id || (data.contacts && data.contacts.find(c => c.is_primary_contact)?.id) || null,
        primary_contact_name: data.primary_contact_name || (data.contacts && data.contacts.find(c => c.is_primary_contact) ? `${data.contacts.find(c => c.is_primary_contact).first_name} ${data.contacts.find(c => c.is_primary_contact).last_name || ''}`.trim() : ""),
        primary_contact_number: data.primary_contact_number || (data.contacts && data.contacts.find(c => c.is_primary_contact)?.mobile_no) || "",
        addresses: data.addresses || [],
        contacts: data.contacts || [],
        bank_accounts: data.bank_accounts || [],
        documents: data.documents || []
      });
      setIsDirty(false);

      // Check if customer has submitted transactions (lock currency if so)
      try {
        const txRes = await fetch(`${API_BASE_URL}/customers/${id}/has-transactions`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (txRes.ok) {
          const txData = await txRes.json();
          setCurrencyLocked(txData.has_transactions === true);
        }
      } catch (e) {
        console.error("Error checking transactions:", e);
      }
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
      console.error(err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleChange = (field, value) => {
    if (permissionsLoaded && !canEditCustomer) return;
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Document Handlers
  const handleFileUpload = async (event) => {
    if (permissionsLoaded && !canEditCustomer) return;
    const file = event.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }

    // Check file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG, PNG, DOC, DOCX, XLS, XLSX files are allowed");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const newDocument = {
        id: Date.now().toString(),
        document_type: "",
        document_number: "",
        issuing_authority: "",
        issue_date: "",
        expiry_date: "",
        attachment: ev.target.result,
        attachment_name: file.name,
        attachment_size: file.size,
        verification_status: "Pending"
      };
      setForm(prev => ({
        ...prev,
        documents: [...(prev.documents || []), newDocument]
      }));
      setIsDirty(true);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleUpdateDocument = (index) => {
    if (editingDoc && editingDoc.document_type) {
      const updatedDocs = [...(form.documents || [])];
      updatedDocs[index] = { ...editingDoc, id: editingDoc.id || Date.now().toString() };
      setForm(prev => ({ ...prev, documents: updatedDocs }));
      setEditingDocIndex(null);
      setEditingDoc(null);
      setIsDirty(true);
    } else {
      setError("Document type is required");
    }
  };

  const handleDeleteDocument = (index) => {
    if (!window.confirm("Remove this document?")) return;
    const updated = form.documents.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, documents: updated }));
    setIsDirty(true);
  };

  const handleViewDocument = (doc) => {
    if (doc.attachment) {
      const newWindow = window.open();
      if (doc.attachment.startsWith('data:image')) {
        newWindow.document.write(`<html><body style="margin:0"><img src="${doc.attachment}" style="max-width:100%"></body></html>`);
      } else if (doc.attachment.startsWith('data:application/pdf')) {
        newWindow.document.write(`<html><body style="margin:0;height:100vh"><embed src="${doc.attachment}" width="100%" height="100%"></body></html>`);
      } else {
        newWindow.location.href = doc.attachment;
      }
    } else {
      alert("No attachment found");
    }
  };

  const handleDownloadDocument = (doc) => {
    if (doc.attachment) {
      const link = document.createElement('a');
      link.href = doc.attachment;
      let ext = 'png';
      if (doc.attachment.includes('pdf')) ext = 'pdf';
      else if (doc.attachment.includes('jpeg')) ext = 'jpg';
      link.download = `${doc.document_type || 'document'}.${ext}`;
      link.click();
    } else {
      alert("No attachment found");
    }
  };

  const handleDeleteCustomer = async () => {
    if (!canDeleteCustomer) {
      setError("You do not have permission to delete customers.");
      return;
    }
    if (!window.confirm("Are you sure you want to delete this customer? This action cannot be undone.")) return;
    
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        navigate('/customers');
      } else {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.detail || (response.status === 403 ? "Permission denied" : "Unknown error");
        setError(msg);
        alert(`Failed to delete customer: ${msg}`);
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
      alert("Error deleting customer");
    }
  };

  const handleSave = async () => {
    if (!form.currency || form.currency.trim() === "") {
      setError("Please select a Currency");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      const { custom_fields } = prepareCustomFieldsForSave(customer?.custom_fields || {});
      const updateData = {
        custom_fields,
        customer_name: form.customer_name || "",
        customer_type: form.customer_type || "Individual",
        customer_group: form.customer_group || "",
        territory: form.territory || "All Territories",
        salutation: form.salutation || null,
        gender: form.gender || null,
        customer_since: form.customer_since || new Date().toISOString().split('T')[0],
        mobile_no: form.mobile_no || null,
        email_id: form.email_id || null,
        phone_no: form.phone_no || null,
        whatsapp_no: form.whatsapp_no || null,
        website: form.website || null,
        tax_registration_no: form.tax_registration_no || null,
        tax_category: form.tax_category || null,
        trade_license_no: form.trade_license_no || null,
        trade_license_issued: form.trade_license_issued || null,
        trade_license_expiry: form.trade_license_expiry || null,
        currency: form.currency || "",
        credit_limit: form.credit_limit ? parseFloat(form.credit_limit) : null,
        payment_terms: form.payment_terms || null,
        price_list: form.price_list || "Standard",
        is_tax_payer: form.is_tax_payer !== false,
        lead_source: form.lead_source || null,
        sales_person: form.sales_person || null,
        account_manager: form.account_manager || null,
        campaign: form.campaign || null,
        sales_stage: form.sales_stage || null,
        annual_revenue: form.annual_revenue ? parseFloat(form.annual_revenue) : null,
        employee_count: form.employee_count ? parseInt(form.employee_count) : null,
        notes: form.notes || null,
        disabled: form.disabled || false,
        is_frozen: form.is_frozen || false,
        freeze_reason: form.freeze_reason || null,
        tags: form.tags || null,
        primary_address_id: form.primary_address_id || null,
        primary_address_text: form.primary_address_text || null,
        primary_contact_id: form.primary_contact_id || null,
        primary_contact_name: form.primary_contact_name || null,
        primary_contact_number: form.primary_contact_number || null,
        addresses: (form.addresses || []).map(a => ({
          ...a,
          street: a.street || a.address_line1 || "",
          area: a.area || a.address_line2 || "",
          building_name: a.building_name || ""
        })),
        contacts: form.contacts || [],
        bank_accounts: form.bank_accounts || [],
        documents: form.documents || []
      };

      // Remove any undefined values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          updateData[key] = null;
        }
      });

      console.log("Update data being sent:", updateData);

      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const result = await response.json();
        await fetchCustomerDetails();
        setIsDirty(false);
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        if (errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            const errors = errorData.detail.map(err =>
              `${err.loc?.join('.')}: ${err.msg}`
            ).join(', ');
            setError(errors);
            alert(errors);
          } else {
            setError(errorData.detail);
            alert(errorData.detail);
          }
        } else {
          setError("Failed to update customer");
        }
      }
    } catch (err) {
      console.error("Save error:", err);
      setError("Network error occurred");
      alert("Network error: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Bank Account Handlers (inline like Customer Modal)
  const handleAddBankAccount = () => {
    if (newBankAccount.bank_name && newBankAccount.account_number) {
      setForm(prev => ({
        ...prev,
        bank_accounts: [...(prev.bank_accounts || []), { ...newBankAccount, id: Date.now().toString() }]
      }));
      setNewBankAccount({
        bank_name: "",
        branch_name: "",
        account_name: "",
        account_number: "",
        iban: "",
        swift_code: "",
        currency: "",
        is_primary_account: false
      });
      setShowAddBankAccount(false);
      setIsDirty(true);
    } else {
      setError("Bank name and account number are required");
    }
  };

  const removeBankAccount = (index) => {
    if (!window.confirm("Remove this bank account?")) return;
    setForm(prev => ({
      ...prev,
      bank_accounts: prev.bank_accounts.filter((_, i) => i !== index)
    }));
    setIsDirty(true);
  };

  const handleUpdateBank = (index) => {
    if (editingBank && editingBank.bank_name && editingBank.account_number) {
      const updatedBanks = [...(form.bank_accounts || [])];
      updatedBanks[index] = { ...editingBank, id: Date.now().toString() };
      setForm(prev => ({ ...prev, bank_accounts: updatedBanks }));
      setEditingBankIndex(null);
      setEditingBank(null);
      setIsDirty(true);
    } else {
      setError("Bank name and account number are required");
    }
  };

  // Address Modal Handlers
  const openAddressModal = (address = null, index = null) => {
    setEditingAddress(address);
    setEditingAddressIndex(index);
    setShowAddressModal(true);
  };

  const handleSaveAddress = async (addressData) => {
    let updatedAddresses = [...(form.addresses || [])];

    if (editingAddressIndex !== null) {
      updatedAddresses[editingAddressIndex] = { ...addressData, id: editingAddress?.id || Date.now() };
    } else {
      updatedAddresses.push({ ...addressData, id: Date.now() });
    }

    setForm(prev => ({ ...prev, addresses: updatedAddresses }));
    setIsDirty(true);
    setShowAddressModal(false);
    setEditingAddress(null);
    setEditingAddressIndex(null);
  };

  const handleDeleteAddress = (index) => {
    if (!window.confirm("Remove this address?")) return;
    const updated = form.addresses.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, addresses: updated }));
    setIsDirty(true);
  };

  // Contact Modal Handlers
  const openContactModal = (contact = null, index = null) => {
    setEditingContact(contact);
    setEditingContactIndex(index);
    setShowContactModal(true);
  };

  const handleSaveContact = async (contactData) => {
    let updatedContacts = [...(form.contacts || [])];

    if (editingContactIndex !== null) {
      updatedContacts[editingContactIndex] = { ...contactData, id: editingContact?.id || Date.now() };
    } else {
      updatedContacts.push({ ...contactData, id: Date.now() });
    }

    setForm(prev => ({ ...prev, contacts: updatedContacts }));
    setIsDirty(true);
    setShowContactModal(false);
    setEditingContact(null);
    setEditingContactIndex(null);
  };

  const handleDeleteContact = (index) => {
    if (!window.confirm("Remove this contact?")) return;
    const updated = form.contacts.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, contacts: updated }));
    setIsDirty(true);
  };

  // Navigation handlers
  const handleNavigateToSalutation = () => {
    const selected = form.salutation;
    if (selected && salutationsData.length > 0) {
      const found = salutationsData.find(s => s.name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/salutations/${found.id}`);
      }
    }
  };

  const handleNavigateToGender = () => {
    const selected = form.gender;
    const genderId = genderIdMap[selected];
    if (genderId) {
      saveModalState();
      navigate(`/genders/${genderId}`);
    }
  };

  const handleNavigateToTerritory = () => {
    const selected = form.territory;
    if (selected && territoriesData.length > 0) {
      const found = territoriesData.find(t => t.territory_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/territories/${found.id}`);
      }
    }
  };

  const handleNavigateToCustomerGroup = () => {
    const selected = form.customer_group;
    if (selected && customerGroupsData.length > 0) {
      const found = customerGroupsData.find(g => g.group_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/customer-groups/${found.id}`);
      }
    }
  };

  const handleNavigateToTaxCategory = () => {
    const selected = form.tax_category;
    if (selected && taxCategoriesData.length > 0) {
      const found = taxCategoriesData.find(tc => tc.title === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/tax-categories/${found.id}`);
      }
    }
  };

  const handleNavigateToCurrency = () => {
    const selected = form.currency;
    if (selected && currenciesData.length > 0) {
      const found = currenciesData.find(c => c.currency_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/currencies/${found.id}`);
      }
    }
  };

  const handleNavigateToPriceList = () => {
    const selected = form.price_list;
    if (selected && priceListsData.length > 0) {
      const found = priceListsData.find(pl => pl.price_list_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/price-lists/${found.id}`);
      }
    }
  };

  const handleNavigateToPaymentTerms = () => {
    const selected = form.payment_terms;  // Changed from form.payment_terms_template
    if (selected && paymentTermsTemplatesData.length > 0) {
      const found = paymentTermsTemplatesData.find(t => t.template_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/payment-terms-templates/${found.id}`);
      }
    }
  };

  const handleNavigateToSalesStage = () => {
    const selected = form.sales_stage;
    if (selected && salesStagesData.length > 0) {
      const found = salesStagesData.find(s => s.name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/sales-stages/${found.id}`);
      }
    }
  };

  const handleNavigateToSource = () => {
    const selected = form.lead_source;
    if (selected) {
      saveModalState();
      navigate(`/sources/${encodeURIComponent(selected)}`);
    }
  };

  const handleNavigateToCampaign = () => {
    const selected = form.campaign;
    if (selected && campaignsData.length > 0) {
      const found = campaignsData.find(c => c.campaign_name === selected);
      if (found?.id) {
        saveModalState();
        navigate(`/campaigns/${found.id}`);
      }
    }
  };

  const handleNavigateToAddress = () => {
    const selectedId = form.primary_address_id;
    if (selectedId) {
      saveModalState();
      navigate(`/addresses/${selectedId}`);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} at ${hours}:${minutes}`;
    } catch (e) {
      return '';
    }
  };

  const timeAgo = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMinutes = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMinutes < 1) return 'just now';
      if (diffMinutes === 1) return '1 minute ago';
      if (diffMinutes < 60) return `${diffMinutes} minutes ago`;
      if (diffHours === 1) return '1 hour ago';
      if (diffHours < 24) return `${diffHours} hours ago`;
      if (diffDays === 1) return 'yesterday';
      if (diffDays < 30) return `${diffDays} days ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch (e) {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="customer-page">
        <style>{css}</style>
        <div className="spinner" style={{ margin: 'auto' }} />
      </div>
    );
  }

  const fullName = form.customer_name || "";
  const initials = fullName.substring(0, 2).toUpperCase();
  const statusColorsObj = statusColors[customer?.status || "Draft"] || statusColors["Draft"];

  return (
    <div className="customer-page">
      <style>{css}</style>

      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-left">
          <button className="menu-icon" onClick={() => navigate('/customers')}>
            <ChevronLeft size={20} />
          </button>
          <span className="customer-title">{fullName || getDoctypeAlias('Customer')}</span>
          <span className="workflow-badge" style={{ background: statusColorsObj.bg, color: statusColorsObj.color }}>
            {customer?.status || "Draft"}
          </span>
          {isDirty && <span className="not-saved-badge">Not Saved</span>}
        </div>
        <div className="topbar-right">
          {canDeleteCustomer && (
            <div style={{ position: 'relative' }}>
              <button className="tb-btn" onClick={() => setShowActionDropdown(!showActionDropdown)}>
                Action <ChevronDown size={16} />
              </button>
              {showActionDropdown && (
                <div style={{
                  position: 'absolute', top: '100%', right: 0, background: 'white',
                  border: '1px solid #e2e8f0', borderRadius: '10px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100,
                  minWidth: '150px', padding: '8px 0', marginTop: '6px'
                }}>
                  <div style={{ padding: '10px 18px', cursor: 'pointer', fontSize: '14px', color: 'red' }} onClick={handleDeleteCustomer}>
                    Delete
                  </div>
                </div>
              )}
            </div>
          )}
          <button className="tb-btn-icon" onClick={() => navigate(-1)}><ChevronLeft size={18} /></button>
          <button className="tb-btn-icon" onClick={() => window.print()}><Printer size={18} /></button>
          <button className="tb-btn-icon" onClick={() => setShowCustomizeModal(true)} title="Customize Customer Form"><Settings size={18} /></button>
          <button className="tb-btn-icon"><MoreVertical size={18} /></button>
          {canEditCustomer && (
            <button className="save-btn" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{
          margin: '12px 24px 0',
          padding: '12px 16px',
          background: '#fef2f2',
          color: '#b91c1c',
          border: '1px solid #fecaca',
          borderRadius: '10px',
          fontSize: '14px',
          fontWeight: 500
        }}>
          {error}
        </div>
      )}

      {/* body */}
      <div className="body-wrap">
        {/* Left Panel */}
        <div className="left-panel">
          <div className="avatar-box">
            <div className="avatar-circle">{initials || <User size={36} />}</div>
            <h2 style={{ margin: 0, fontSize: 16 }}>{fullName}</h2>
            <span className="customer-code">Code: {customer?.customer_code || `#${id?.substring(0, 8)}`}</span>
          </div>

          <div className="meta-items">
            <div style={{ padding: '0 16px' }}>
              <RecordSidebar
                doctype="customers"
                docId={id}
                assignedTo={form.sales_person || form.account_manager}
                onAssignedTo={(val) => handleChange("sales_person", val)}
                tags={form.tags || ""}
                onTagsChange={(val) => handleChange("tags", val)}
                ownerOptions={[]}
                sharedWith={[]}
              />
            </div>
            <div className="meta-divider" style={{ marginTop: '20px' }} />
            <div className="meta-footer">
              <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#64748b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Heart size={16} /><span>0</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MessageSquare size={16} /><span>0</span></div>
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '16px', lineHeight: '1.5' }}>
                <div>You last edited this — {timeAgo(customer?.updated_at)}</div>
                <div>Created {timeAgo(customer?.created_at)}</div>
              </div>
              <button className="follow-btn">FOLLOW</button>
            </div>
          </div>
        </div>

        {/* Right area */}
        <div className="right-area">
          <div className="tabs-bar">
            {SECTIONS.map(s => (
              <button key={s} className={`tab ${activeTab === s ? 'active' : ''}`} onClick={() => setActiveTab(s)}>
                {s}
              </button>
            ))}
          </div>

          <div className="form-content">
            {/* Details Tab */}
            {activeTab === "Details" && (
              <>
                {/* Basic Information */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><ShieldCheck size={20} color="#099268" /><h3>Basic Information</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      {!isFieldHidden("customer_name") && (
                        <div className="info-field"><label className="info-label">{getFieldProperty("customer_name").label || (form.customer_type === 'Company' ? 'Organization Name' : 'Customer Name')}</label><input className="field-input" value={form.customer_name} onChange={e => handleChange("customer_name", e.target.value)} disabled={isFieldReadOnly("customer_name")} placeholder={getFieldProperty("customer_name").placeholder || ""} /></div>
                      )}
                      {!isFieldHidden("customer_type") && (
                        <div className="info-field"><label className="info-label">{getFieldProperty("customer_type").label || "Customer Type"}</label><select className="field-select" value={form.customer_type} onChange={e => handleChange("customer_type", e.target.value)} disabled={isFieldReadOnly("customer_type")}><option value="Individual">Individual</option><option value="Company">Company</option><option value="Partnership">Partnership</option></select></div>
                      )}

                      {!isFieldHidden("customer_group") && (
                        <SearchableSelect options={customerGroupsData.map(g => g.group_name)} value={form.customer_group} onChange={(val) => handleChange("customer_group", val)} placeholder={getFieldProperty("customer_group").placeholder || "Select customer group..."} entityName="Customer Group" onCreateNew={() => { if (sessionStorage) { sessionStorage.setItem('soPrefillData', JSON.stringify(form)); } navigate('/customer-groups/new'); }} onAdvancedSearch={() => openAdvSearch("customer_group")} canNavigate={true} onNavigateToDetail={handleNavigateToCustomerGroup} label={getFieldProperty("customer_group").label || "Customer Group"} required={isFieldRequired("customer_group")} disabled={isFieldReadOnly("customer_group")} className="field-input" />
                      )}

                      {!isFieldHidden("territory") && (
                        <SearchableSelect options={territoriesData.map(t => t.territory_name)} value={form.territory} onChange={(val) => handleChange("territory", val)} placeholder={getFieldProperty("territory").placeholder || "Select territory..."} entityName="Territory" onCreateNew={() => openSubModal('new-territory')} onAdvancedSearch={() => openAdvSearch("territory")} canNavigate={true} onNavigateToDetail={handleNavigateToTerritory} label={getFieldProperty("territory").label || "Territory"} required={isFieldRequired("territory")} disabled={isFieldReadOnly("territory")} className="field-input" />
                      )}

                      {!isFieldHidden("customer_since") && (
                        <div className="info-field"><label className="info-label">{getFieldProperty("customer_since").label || "Customer Since"}</label><input type="date" className="field-input" value={form.customer_since} onChange={e => handleChange("customer_since", e.target.value)} disabled={isFieldReadOnly("customer_since")} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                      )}
                      {/* Organization Custom Fields */}
                      {getSectionCustomFields('organization').map(cf => (
                        <DynamicCustomField
                          key={cf.fieldname}
                          field={cf}
                          value={getFieldValue(cf.fieldname)}
                          onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                          disabled={isFieldReadOnly(cf.fieldname)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><Phone size={20} color="#099268" /><h3> {getDoctypeAlias('Contact')} Details </h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      <SearchableSelect
                        options={(form.contacts || []).map(c =>
                          `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                        )}
                        value={form.primary_contact_id ?
                          (() => {
                            const c = (form.contacts || []).find(c => c.id === form.primary_contact_id);
                            return c ? `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` : "";
                          })() : ""}
                        onChange={(val) => {
                          const contact = (form.contacts || []).find(c =>
                            `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                          );
                          if (contact) {
                            const updatedContacts = form.contacts.map(c => ({
                              ...c,
                              is_primary_contact: c.id === contact.id
                            }));
                            setForm(prev => ({
                              ...prev,
                              primary_contact_id: contact.id,
                              primary_contact_name: `${contact.first_name} ${contact.last_name || ''}`.trim(),
                              contacts: updatedContacts
                            }));
                          }
                        }}
                        placeholder="Select contact..."
                        entityName="Contact"
                        onCreateNew={() => navigate('/create-contact')}
                        canNavigate={true}
                        onNavigateToDetail={() => {
                          if (form.primary_contact_id) {
                            navigate(`/contact-list?contact_id=${form.primary_contact_id}`);
                          }
                        }}
                        label="Customer Primary Contact"
                        disabled={isFieldReadOnly("primary_contact") || isFieldReadOnly("primary_contact_id")}
                        isReadOnly={isFieldReadOnly("primary_contact") || isFieldReadOnly("primary_contact_id")}
                      />

                      {!isFieldHidden("primary_contact_number") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("primary_contact_number").label || "Primary Contact Number"}</label>
                          <input 
                            className="field-input" 
                            value={form.primary_contact_number || ""} 
                            onChange={e => handleChange("primary_contact_number", e.target.value)} 
                            disabled={isFieldReadOnly("primary_contact_number")}
                            readOnly={isFieldReadOnly("primary_contact_number")}
                            placeholder={getFieldProperty("primary_contact_number").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("salutation") && (
                        <SearchableSelect 
                          options={salutationsData.map(s => s.name)} 
                          value={form.salutation} 
                          onChange={(val) => handleChange("salutation", val)} 
                          placeholder={getFieldProperty("salutation").placeholder || "Select salutation..."} 
                          entityName="Salutation" 
                          onCreateNew={() => openSubModal('new-salutation')} 
                          onAdvancedSearch={() => openAdvSearch("salutation")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToSalutation} 
                          label={getFieldProperty("salutation").label || "Salutation"} 
                          className="field-input"
                          disabled={isFieldReadOnly("salutation")}
                          isReadOnly={isFieldReadOnly("salutation")}
                          required={isFieldRequired("salutation")}
                        />
                      )}

                      {!isFieldHidden("gender") && (
                        <SearchableSelect 
                          options={gendersData.map(g => g.name)} 
                          value={form.gender} 
                          onChange={(val) => handleChange("gender", val)} 
                          placeholder={getFieldProperty("gender").placeholder || "Select gender..."} 
                          entityName="Gender" 
                          onCreateNew={() => openSubModal('new-gender')} 
                          onAdvancedSearch={() => openAdvSearch("gender")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToGender} 
                          label={getFieldProperty("gender").label || "Gender"} 
                          className="field-input"
                          disabled={isFieldReadOnly("gender")}
                          isReadOnly={isFieldReadOnly("gender")}
                          required={isFieldRequired("gender")}
                        />
                      )}
                      {/* Contact/Address Custom Fields */}
                      {getSectionCustomFields('contact').concat(getSectionCustomFields('address')).map(cf => (
                        <DynamicCustomField
                          key={cf.fieldname}
                          field={cf}
                          value={getFieldValue(cf.fieldname)}
                          onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                          disabled={isFieldReadOnly(cf.fieldname)}
                        />
                      ))}
                    </div>
                  </div>
                </div>


                {/* Financial Settings */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><CreditCard size={20} color="#099268" /><h3>Financial Settings</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      {!isFieldHidden("currency") && (
                        <div style={{ position: 'relative' }}>
                          {currencyLocked && (
                            <span style={{ position: 'absolute', right: 0, top: '-2px', color: '#000000', fontSize: '11px', fontWeight: 600, zIndex: 1 }}>
                              Locked (Has transactions)
                            </span>
                          )}
                          <SearchableSelect 
                            options={currenciesData.map(c => c.currency_name)} 
                            value={form.currency} 
                            onChange={(val) => handleChange("currency", val)} 
                            placeholder={getFieldProperty("currency").placeholder || "Select currency..."} 
                            entityName="Currency" 
                            onCreateNew={() => openSubModal('new-currency')} 
                            onAdvancedSearch={() => openAdvSearch("currency")} 
                            canNavigate={true} 
                            onNavigateToDetail={handleNavigateToCurrency} 
                            label={getFieldProperty("currency").label || "Currency"} 
                            required={isFieldRequired("currency") || true} 
                            isReadOnly={currencyLocked || isFieldReadOnly("currency")} 
                            disabled={currencyLocked || isFieldReadOnly("currency")} 
                            className="field-input" 
                          />
                        </div>
                      )}

                      {!isFieldHidden("price_list") && (
                        <SearchableSelect 
                          options={priceListsData.map(pl => pl.price_list_name)} 
                          value={form.price_list} 
                          onChange={(val) => handleChange("price_list", val)} 
                          placeholder={getFieldProperty("price_list").placeholder || "Select price list..."} 
                          entityName="Price List" 
                          onCreateNew={() => openSubModal('new-price-list')} 
                          onAdvancedSearch={() => openAdvSearch("price_list")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToPriceList} 
                          label={getFieldProperty("price_list").label || "Price List"} 
                          required={isFieldRequired("price_list")}
                          disabled={isFieldReadOnly("price_list")}
                          isReadOnly={isFieldReadOnly("price_list")}
                          className="field-input" 
                        />
                      )}

                      {!isFieldHidden("payment_terms") && (
                        <SearchableSelect
                          options={paymentTermsTemplatesData.map(t => t.template_name)}
                          value={form.payment_terms}
                          onChange={(val) => handleChange("payment_terms", val)}
                          placeholder={getFieldProperty("payment_terms").placeholder || "Select payment terms..."}
                          entityName="Payment Terms Template"
                          onCreateNew={() => openSubModal('new-payment-terms-template')}
                          onAdvancedSearch={() => openAdvSearch("payment_terms")}
                          canNavigate={true}
                          onNavigateToDetail={handleNavigateToPaymentTerms}
                          label={getFieldProperty("payment_terms").label || "Payment Terms Template"}
                          required={isFieldRequired("payment_terms")}
                          disabled={isFieldReadOnly("payment_terms")}
                          isReadOnly={isFieldReadOnly("payment_terms")}
                          className="field-input"
                        />
                      )}

                      {!isFieldHidden("credit_limit") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("credit_limit").label || "Credit Limit"}</label>
                          <input 
                            type="number" 
                            className="field-input" 
                            value={form.credit_limit} 
                            onChange={e => handleChange("credit_limit", e.target.value)} 
                            disabled={isFieldReadOnly("credit_limit")}
                            readOnly={isFieldReadOnly("credit_limit")}
                            placeholder={getFieldProperty("credit_limit").placeholder || ""}
                          />
                        </div>
                      )}
                      {/* Financial Custom Fields */}
                      {getSectionCustomFields('financial').map(cf => (
                        <DynamicCustomField
                          key={cf.fieldname}
                          field={cf}
                          value={getFieldValue(cf.fieldname)}
                          onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                          disabled={isFieldReadOnly(cf.fieldname)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bank Accounts Section - Inline table like Customer Modal */}


                {/* Tax & Legal */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><Building size={20} color="#099268" /><h3>Tax & Legal Information</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      {!isFieldHidden("tax_category") && (
                        <SearchableSelect 
                          options={taxCategoriesData.map(tc => tc.title)} 
                          value={form.tax_category} 
                          onChange={(val) => handleChange("tax_category", val)} 
                          placeholder={getFieldProperty("tax_category").placeholder || "Select tax category..."} 
                          entityName="Tax Category" 
                          onCreateNew={() => openSubModal('new-tax-category')} 
                          onAdvancedSearch={() => openAdvSearch("tax_category")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToTaxCategory} 
                          label={getFieldProperty("tax_category").label || "Tax Category"} 
                          required={isFieldRequired("tax_category")}
                          disabled={isFieldReadOnly("tax_category")}
                          isReadOnly={isFieldReadOnly("tax_category")}
                          className="field-input" 
                        />
                      )}

                      {!isFieldHidden("tax_registration_no") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("tax_registration_no").label || "Tax Registration No / TRN"}</label>
                          <input 
                            className="field-input" 
                            value={form.tax_registration_no} 
                            onChange={e => handleChange("tax_registration_no", e.target.value)} 
                            disabled={isFieldReadOnly("tax_registration_no")}
                            readOnly={isFieldReadOnly("tax_registration_no")}
                            placeholder={getFieldProperty("tax_registration_no").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("trade_license_no") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("trade_license_no").label || "Trade License No"}</label>
                          <input 
                            className="field-input" 
                            value={form.trade_license_no} 
                            onChange={e => handleChange("trade_license_no", e.target.value)} 
                            disabled={isFieldReadOnly("trade_license_no")}
                            readOnly={isFieldReadOnly("trade_license_no")}
                            placeholder={getFieldProperty("trade_license_no").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("trade_license_issued") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("trade_license_issued").label || "Trade License Issued"}</label>
                          <input 
                            type="date" 
                            className="field-input" 
                            value={form.trade_license_issued || ""} 
                            onChange={e => handleChange("trade_license_issued", e.target.value)} 
                            disabled={isFieldReadOnly("trade_license_issued")}
                            onClick={(e) => { try { if (!isFieldReadOnly("trade_license_issued")) e.target.showPicker(); } catch (err) { } }} 
                          />
                        </div>
                      )}

                      {!isFieldHidden("trade_license_expiry") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("trade_license_expiry").label || "Trade License Expiry"}</label>
                          <input 
                            type="date" 
                            className="field-input" 
                            value={form.trade_license_expiry} 
                            onChange={e => handleChange("trade_license_expiry", e.target.value)} 
                            disabled={isFieldReadOnly("trade_license_expiry")}
                            onClick={(e) => { try { if (!isFieldReadOnly("trade_license_expiry")) e.target.showPicker(); } catch (err) { } }} 
                          />
                        </div>
                      )}

                      {!isFieldHidden("is_tax_payer") && (
                        <div className="info-field">
                          <label className="field-checkbox-row">
                            <input 
                              type="checkbox" 
                              checked={form.is_tax_payer} 
                              onChange={e => handleChange("is_tax_payer", e.target.checked)} 
                              disabled={isFieldReadOnly("is_tax_payer")}
                            />
                            <span>{getFieldProperty("is_tax_payer").label || "Yes, registered for tax"}</span>
                          </label>
                        </div>
                      )}
                      {/* Tax Custom Fields */}
                      {getSectionCustomFields('tax').map(cf => (
                        <DynamicCustomField
                          key={cf.fieldname}
                          field={cf}
                          value={getFieldValue(cf.fieldname)}
                          onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                          disabled={isFieldReadOnly(cf.fieldname)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* CRM & Sales */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><TrendingUp size={20} color="#099268" /><h3>CRM & Sales</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      {!isFieldHidden("lead_source") && (
                        <SearchableSelect 
                          options={sourcesData} 
                          value={form.lead_source} 
                          onChange={(val) => handleChange("lead_source", val)} 
                          placeholder={getFieldProperty("lead_source").placeholder || "Select lead source..."} 
                          entityName="Source" 
                          onCreateNew={() => openSubModal('new-lead-source')} 
                          onAdvancedSearch={() => openAdvSearch("lead_source")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToSource} 
                          label={getFieldProperty("lead_source").label || "Lead Source"} 
                          required={isFieldRequired("lead_source")}
                          disabled={isFieldReadOnly("lead_source")}
                          isReadOnly={isFieldReadOnly("lead_source")}
                          className="field-input" 
                        />
                      )}

                      {!isFieldHidden("sales_stage") && (
                        <SearchableSelect 
                          options={salesStagesData.map(s => s.name)} 
                          value={form.sales_stage} 
                          onChange={(val) => handleChange("sales_stage", val)} 
                          placeholder={getFieldProperty("sales_stage").placeholder || "Select sales stage..."} 
                          entityName="Sales Stage" 
                          onCreateNew={() => openSubModal('new-sales-stage')} 
                          onAdvancedSearch={() => openAdvSearch("sales_stage")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToSalesStage} 
                          label={getFieldProperty("sales_stage").label || "Sales Stage"} 
                          required={isFieldRequired("sales_stage")}
                          disabled={isFieldReadOnly("sales_stage")}
                          isReadOnly={isFieldReadOnly("sales_stage")}
                          className="field-input" 
                        />
                      )}

                      {!isFieldHidden("sales_person") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("sales_person").label || "Sales Person"}</label>
                          <input 
                            className="field-input" 
                            value={form.sales_person} 
                            onChange={e => handleChange("sales_person", e.target.value)} 
                            disabled={isFieldReadOnly("sales_person")}
                            readOnly={isFieldReadOnly("sales_person")}
                            placeholder={getFieldProperty("sales_person").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("account_manager") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("account_manager").label || "Account Manager"}</label>
                          <input 
                            className="field-input" 
                            value={form.account_manager} 
                            onChange={e => handleChange("account_manager", e.target.value)} 
                            disabled={isFieldReadOnly("account_manager")}
                            readOnly={isFieldReadOnly("account_manager")}
                            placeholder={getFieldProperty("account_manager").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("campaign") && (
                        <SearchableSelect 
                          options={campaignsData.map(c => c.campaign_name)} 
                          value={form.campaign} 
                          onChange={(val) => handleChange("campaign", val)} 
                          placeholder={getFieldProperty("campaign").placeholder || "Select campaign..."} 
                          entityName="Campaign" 
                          onCreateNew={() => openSubModal('new-campaign')} 
                          onAdvancedSearch={() => openAdvSearch("campaign")} 
                          canNavigate={true} 
                          onNavigateToDetail={handleNavigateToCampaign} 
                          label={getFieldProperty("campaign").label || "Campaign"} 
                          required={isFieldRequired("campaign")}
                          disabled={isFieldReadOnly("campaign")}
                          isReadOnly={isFieldReadOnly("campaign")}
                          className="field-input" 
                        />
                      )}

                      {!isFieldHidden("annual_revenue") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("annual_revenue").label || "Annual Revenue"}</label>
                          <input 
                            type="number" 
                            className="field-input" 
                            value={form.annual_revenue} 
                            onChange={e => handleChange("annual_revenue", e.target.value)} 
                            disabled={isFieldReadOnly("annual_revenue")}
                            readOnly={isFieldReadOnly("annual_revenue")}
                            placeholder={getFieldProperty("annual_revenue").placeholder || ""}
                          />
                        </div>
                      )}

                      {!isFieldHidden("employee_count") && (
                        <div className="info-field">
                          <label className="info-label">{getFieldProperty("employee_count").label || "Employee Count"}</label>
                          <input 
                            type="number" 
                            className="field-input" 
                            value={form.employee_count} 
                            onChange={e => handleChange("employee_count", e.target.value)} 
                            disabled={isFieldReadOnly("employee_count")}
                            readOnly={isFieldReadOnly("employee_count")}
                            placeholder={getFieldProperty("employee_count").placeholder || ""}
                          />
                        </div>
                      )}
                      {/* CRM & Sales Custom Fields */}
                      {getSectionCustomFields('crm').concat(getSectionCustomFields('sales')).map(cf => (
                        <DynamicCustomField
                          key={cf.fieldname}
                          field={cf}
                          value={getFieldValue(cf.fieldname)}
                          onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                          disabled={isFieldReadOnly(cf.fieldname)}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Additional / Unassigned Custom Fields */}
                {unassignedCustomFields.length > 0 && (
                  <div className="info-card">
                    <div className="card-header"><div className="card-header-left"><Settings size={20} color="#099268" /><h3>Additional Custom Fields</h3></div></div>
                    <div className="card-body">
                      <div className="info-grid">
                        {unassignedCustomFields.map(cf => (
                          <DynamicCustomField
                            key={cf.fieldname}
                            field={cf}
                            value={getFieldValue(cf.fieldname)}
                            onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                            disabled={isFieldReadOnly(cf.fieldname)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Custom Sections from Saved Layout */}
                {customSections.map(sec => {
                  const secFields = Array.from(new Set([
                    ...getSectionCustomFields(sec.key),
                    ...(sec.label ? getSectionCustomFields(sec.label) : [])
                  ].map(f => f.fieldname))).map(fn => {
                    return (getSectionCustomFields(sec.key).find(f => f.fieldname === fn) ||
                            getSectionCustomFields(sec.label).find(f => f.fieldname === fn));
                  });
                  if (secFields.length === 0) return null;
                  return (
                    <div key={sec.key} className="info-card">
                      <div className="card-header"><div className="card-header-left"><Settings size={20} color="#099268" /><h3>{sec.label || sec.title || sec.key}</h3></div></div>
                      <div className="card-body">
                        <div className="info-grid">
                          {secFields.map(cf => (
                            <DynamicCustomField
                              key={cf.fieldname}
                              field={cf}
                              value={getFieldValue(cf.fieldname)}
                              onChange={(val) => { setFieldValue(cf.fieldname, val); setIsDirty(true); }}
                              disabled={isFieldReadOnly(cf.fieldname)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Internal Controls */}
                <div className="info-card">
                  <div className="card-header"><div className="card-header-left"><ShieldCheck size={20} color="#099268" /><h3>Internal Controls</h3></div></div>
                  <div className="card-body">
                    <div className="info-grid">
                      {!isFieldHidden("disabled") && (
                        <div className="info-field">
                          <label className="field-checkbox-row">
                            <input 
                              type="checkbox" 
                              checked={form.disabled} 
                              onChange={e => handleChange("disabled", e.target.checked)} 
                              disabled={isFieldReadOnly("disabled")}
                            />
                            <span>{getFieldProperty("disabled").label || "Disabled Account"}</span>
                          </label>
                        </div>
                      )}

                      {!isFieldHidden("is_frozen") && (
                        <div className="info-field">
                          <label className="field-checkbox-row">
                            <input 
                              type="checkbox" 
                              checked={form.is_frozen} 
                              onChange={e => handleChange("is_frozen", e.target.checked)} 
                              disabled={isFieldReadOnly("is_frozen")}
                            />
                            <span>{getFieldProperty("is_frozen").label || "Frozen Account"}</span>
                          </label>
                        </div>
                      )}

                      {!isFieldHidden("is_internal_customer") && (
                        <div className="info-field">
                          <label className="field-checkbox-row">
                            <input 
                              type="checkbox" 
                              checked={form.is_internal_customer} 
                              onChange={e => handleChange("is_internal_customer", e.target.checked)} 
                              disabled={isFieldReadOnly("is_internal_customer")}
                            />
                            <span>{getFieldProperty("is_internal_customer").label || "Internal Customer"}</span>
                          </label>
                        </div>
                      )}
                    </div>
                    {form.is_frozen && !isFieldHidden("freeze_reason") && (
                      <div className="info-field" style={{ marginTop: 16 }}>
                        <label className="info-label">{getFieldProperty("freeze_reason").label || "Freeze Reason"}</label>
                        <textarea 
                          className="field-textarea" 
                          value={form.freeze_reason} 
                          onChange={e => handleChange("freeze_reason", e.target.value)} 
                          rows={2} 
                          disabled={isFieldReadOnly("freeze_reason")}
                          readOnly={isFieldReadOnly("freeze_reason")}
                          placeholder={getFieldProperty("freeze_reason").placeholder || ""}
                        />
                      </div>
                    )}
                    {!isFieldHidden("notes") && (
                      <div className="info-field" style={{ marginTop: 16 }}>
                        <label className="info-label">{getFieldProperty("notes").label || "Internal Notes"}</label>
                        <textarea 
                          className="field-textarea" 
                          value={form.notes} 
                          onChange={e => handleChange("notes", e.target.value)} 
                          rows={3} 
                          disabled={isFieldReadOnly("notes")}
                          readOnly={isFieldReadOnly("notes")}
                          placeholder={getFieldProperty("notes").placeholder || ""}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Addresses Tab */}
            {activeTab === "Addresses" && (
              <div className="info-card">
                <div className="card-header" style={{ justifyContent: 'space-between' }}>
                  <div className="card-header-left"><MapPin size={20} color="#099268" /><h3>Dynamic Mapped Office Locations</h3></div>

                </div>
                <div className="card-body">
                  <GlobalAddressSection 
                    addresses={form.addresses || []} 
                    setAddresses={(updater) => {
                      if (permissionsLoaded && !canEditCustomer) return;
                      setForm(prev => ({
                        ...prev,
                        addresses: typeof updater === 'function' ? updater(prev.addresses || []) : updater
                      }));
                      setIsDirty(true);
                    }} 
                    isReadOnly={!canEditCustomer}
                  />
                </div>
              </div>
            )}

            {/* Contacts Tab */}
            {activeTab === "Contacts" && (
              <div className="info-card">
                <div className="card-header" style={{ justifyContent: 'space-between' }}>
                  <div className="card-header-left">
                    <Users size={20} color="#099268" />
                    <h3>Contacts</h3>
                  </div>

                </div>
                <div className="card-body">
                  {/* SearchableSelect to link existing contacts */}
                  <SearchableSelect
                    options={linkedContactsData.map(c =>
                      `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}`
                    )}
                    value=""
                    onChange={(val) => {
                      const contact = linkedContactsData.find(c =>
                        `${c.first_name} ${c.last_name || ''} - ${c.email_id || c.mobile_no || ''}` === val
                      );
                      if (contact) {
                        // Create an embedded contact object
                        const newContact = {
                          salutation: contact.salutation || '',
                          first_name: contact.first_name,
                          middle_name: contact.middle_name || '',
                          last_name: contact.last_name || '',
                          designation: contact.designation || '',
                          department: contact.department || '',
                          email_id: contact.email_id || '',
                          mobile_no: contact.mobile_no || '',
                          phone_no: contact.phone_no || '',
                          is_primary_contact: form.contacts?.length === 0,
                          is_billing_contact: false,
                          is_technical_contact: false
                        };

                        setForm(prev => ({
                          ...prev,
                          contacts: [...(prev.contacts || []), newContact]
                        }));
                        setIsDirty(true);
                      }
                    }}
                    placeholder="Select existing contact..."
                    entityName="Contact"
                    onCreateNew={() => openContactModal()}
                    onAdvancedSearch={() => openAdvSearch("contact")}
                    canNavigate={true}
                    onNavigateToDetail={() => {
                      if (form.primary_contact_id) {
                        saveModalState();
                        navigate(`/contact-list?contact_id=${form.primary_contact_id}`);
                      }
                    }}
                    loading={loadingContacts}
                    label="Link Existing Contact"
                    disabled={!canEditCustomer}
                    isReadOnly={!canEditCustomer}
                  />

                  {/* List of linked contacts */}
                  <div style={{ marginTop: 24 }}>
                    <div className="info-label">Linked Contacts</div>
                    {!form.contacts || form.contacts.length === 0 ? (
                      <div className="empty-state">No contacts linked yet.</div>
                    ) : (
                      form.contacts.map((contact, idx) => (
                        <div key={idx} className="contact-card">
                          <div className="card-header-mini">
                            <span className="badge">{contact.is_primary_contact ? 'Primary Contact' : 'Contact'}</span>
                            {canEditCustomer && (
                              <div className="action-buttons">
                                <button onClick={() => openContactModal(contact, idx)}><Edit3 size={14} /></button>
                                <button onClick={() => handleDeleteContact(idx)}><Trash2 size={14} /></button>
                              </div>
                            )}
                          </div>
                          <div className="info-grid">
                            <div><span className="info-label">Name</span><div>{contact.first_name} {contact.last_name || ''}</div></div>
                            {contact.email_id && <div><span className="info-label">Email</span><div>{contact.email_id}</div></div>}
                            {contact.mobile_no && <div><span className="info-label">Mobile</span><div>{contact.mobile_no}</div></div>}
                            {contact.designation && <div><span className="info-label">Designation</span><div>{contact.designation}</div></div>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === "Documents" && (
              <div className="info-card">
                <div className="card-header" style={{ justifyContent: 'space-between' }}>
                  <div className="card-header-left">
                    <FileText size={20} color="#099268" />
                    <h3>Documents & Attachments</h3>
                  </div>
                  {canEditCustomer && (
                    <label className="add-btn" style={{ cursor: 'pointer' }}>
                      <Plus size={14} /> Upload Document
                      <input
                        type="file"
                        style={{ display: 'none' }}
                        onChange={handleFileUpload}
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                      />
                    </label>
                  )}
                </div>
                <div className="card-body">
                  {attachmentsLoading ? (
                    <div className="spinner" style={{ width: 32, height: 32 }} />
                  ) : !form.documents || form.documents.length === 0 ? (
                    <div className="empty-state">
                      <FileText size={48} style={{ marginBottom: 16, opacity: 0.3 }} />
                      <p>No documents uploaded yet.</p>
                      <p style={{ fontSize: 12, marginTop: 8 }}>Click "Upload Document" to add files</p>
                    </div>
                  ) : (
                    <div className="child-table-container">
                      <table className="child-table">
                        <thead>
                          <tr>
                            <th>Document Type</th>
                            <th>Document Number</th>
                            <th>Issue Date</th>
                            <th>Expiry Date</th>
                            <th>Status</th>
                            <th style={{ width: '100px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {form.documents.map((doc, idx) => {
                            const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                            const expiringSoon = doc.expiry_date && !isExpired &&
                              new Date(doc.expiry_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

                            return editingDocIndex === idx ? (
                              <tr key={idx}>
                                <td>
                                  <select
                                    className="field-select"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    value={editingDoc.document_type}
                                    onChange={e => setEditingDoc({ ...editingDoc, document_type: e.target.value })}
                                  >
                                    <option value="">Select Type</option>
                                    <option value="Passport">Passport</option>
                                    <option value="National ID">National ID</option>
                                    <option value="Trade License">Trade License</option>
                                    <option value="VAT Certificate">VAT Certificate</option>
                                    <option value="Bank Statement">Bank Statement</option>
                                    <option value="Utility Bill">Utility Bill</option>
                                    <option value="Company MOA">Company MOA</option>
                                    <option value="Power of Attorney">Power of Attorney</option>
                                  </select>
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    placeholder="Document Number"
                                    value={editingDoc.document_number || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, document_number: e.target.value })}
                                  />
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    type="date"
                                    value={editingDoc.issue_date || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, issue_date: e.target.value })}
                                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                  />
                                </td>
                                <td>
                                  <input
                                    className="field-input"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    type="date"
                                    value={editingDoc.expiry_date || ''}
                                    onChange={e => setEditingDoc({ ...editingDoc, expiry_date: e.target.value })}
                                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                  />
                                </td>
                                <td>
                                  <select
                                    className="field-select"
                                    style={{ height: 36, padding: '0 8px', fontSize: 13 }}
                                    value={editingDoc.verification_status || 'Pending'}
                                    onChange={e => setEditingDoc({ ...editingDoc, verification_status: e.target.value })}
                                  >
                                    <option value="Pending">Pending</option>
                                    <option value="Verified">Verified</option>
                                    <option value="Rejected">Rejected</option>
                                  </select>
                                </td>
                                <td>
                                  <div className="child-table-actions">
                                    <button className="child-btn" style={{ color: '#099268' }} onClick={() => handleUpdateDocument(idx)}>✕</button>
                                    <button className="child-btn child-btn-delete" onClick={() => { setEditingDocIndex(null); setEditingDoc(null); }}>✕</button>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              <tr key={idx}>
                                <td style={{ fontWeight: 500 }}>{doc.document_type || '—'}</td>
                                <td>{doc.document_number || '—'}</td>
                                <td>{doc.issue_date || '—'}</td>
                                <td>
                                  <span style={{
                                    color: isExpired ? '#dc2626' : expiringSoon ? '#d97706' : '#1e293b',
                                    fontWeight: isExpired || expiringSoon ? 600 : 400
                                  }}>
                                    {doc.expiry_date || '—'}
                                    {isExpired && <span style={{ marginLeft: 6, fontSize: 10, background: '#fee2e2', color: '#dc2626', padding: '2px 6px', borderRadius: 10 }}>EXPIRED</span>}
                                    {expiringSoon && <span style={{ marginLeft: 6, fontSize: 10, background: '#fef3c7', color: '#d97706', padding: '2px 6px', borderRadius: 10 }}>SOON</span>}
                                  </span>
                                </td>
                                <td>
                                  <span className={`status-badge-small ${doc.verification_status?.toLowerCase() || 'pending'}`}>
                                    {doc.verification_status || 'Pending'}
                                  </span>
                                </td>
                                <td>
                                  <div className="child-table-actions">
                                    {doc.attachment && (
                                      <button className="child-btn" onClick={() => handleViewDocument(doc)} title="View">
                                        <Eye size={14} />
                                      </button>
                                    )}
                                    {doc.attachment && (
                                      <button className="child-btn" onClick={() => handleDownloadDocument(doc)} title="Download">
                                        <Download size={14} />
                                      </button>
                                    )}
                                    {canEditCustomer && (
                                      <>
                                        <button className="child-btn" onClick={() => { setEditingDocIndex(idx); setEditingDoc({ ...doc }); }} title="Edit">
                                          <Edit3 size={13} />
                                        </button>
                                        <button className="child-btn child-btn-delete" onClick={() => handleDeleteDocument(idx)} title="Delete">
                                          <Trash2 size={14} />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Bank Accounts Tab - Keep for reference, but main bank accounts are in Details tab */}
            {activeTab === "Bank Accounts" && (
              <div className="info-card">
                <div className="card-header"><div className="card-header-left"><CreditCard size={20} color="#099268" /><h3>Bank Accounts</h3></div></div>
                <div className="card-body">
                  <div className="child-table-container">
                    <table className="child-table">
                      <thead>
                        <tr>
                          <th>Bank Name</th>
                          <th>Account Name</th>
                          <th>Account Number</th>
                          <th>IBAN</th>
                          <th>Primary</th>
                          <th style={{ width: '60px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {form.bank_accounts && form.bank_accounts.length > 0 ? (
                          form.bank_accounts.map((bank, idx) => (
                            <tr key={idx}>
                              {editingBankIndex === idx ? (
                                <>
                                  <td colSpan={5}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: '8px 0' }}>
                                      <input className="field-input" style={{ height: 36 }} placeholder="Bank Name *"
                                        value={editingBank.bank_name}
                                        onChange={e => setEditingBank({ ...editingBank, bank_name: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="Account Name"
                                        value={editingBank.account_name || ''}
                                        onChange={e => setEditingBank({ ...editingBank, account_name: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="Account Number *"
                                        value={editingBank.account_number}
                                        onChange={e => setEditingBank({ ...editingBank, account_number: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="IBAN"
                                        value={editingBank.iban || ''}
                                        onChange={e => setEditingBank({ ...editingBank, iban: e.target.value })} />
                                      <input className="field-input" style={{ height: 36 }} placeholder="SWIFT"
                                        value={editingBank.swift_code || ''}
                                        onChange={e => setEditingBank({ ...editingBank, swift_code: e.target.value })} />
                                      <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                                        <input type="checkbox" checked={editingBank.is_primary_account || false}
                                          onChange={e => setEditingBank({ ...editingBank, is_primary_account: e.target.checked })} />
                                        Primary
                                      </label>
                                    </div>
                                  </td>
                                  <td>
                                    <div className="child-table-actions">
                                      <button className="child-btn" style={{ color: '#099268' }}
                                        onClick={() => handleUpdateBank(idx)}>✕</button>
                                      <button className="child-btn child-btn-delete"
                                        onClick={() => { setEditingBankIndex(null); setEditingBank(null); }}>✕</button>
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td>{bank.bank_name}</td>
                                  <td>{bank.account_name}</td>
                                  <td>{bank.account_number}</td>
                                  <td>{bank.iban || '—'}</td>
                                  <td>{bank.is_primary_account ? '?' : ''}</td>
                                  <td>
                                    {canEditCustomer && (
                                      <div className="child-table-actions">
                                        <button className="child-btn" title="Edit"
                                          onClick={() => { setEditingBankIndex(idx); setEditingBank({ ...bank }); }}>
                                          <Edit3 size={13} />
                                        </button>
                                        <button className="child-btn child-btn-delete" onClick={() => removeBankAccount(idx)}>
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </>
                              )}
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                              No bank accounts added yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {canEditCustomer && (!showAddBankAccount ? (
                    <div className="add-row-btn" onClick={() => setShowAddBankAccount(true)}>
                      <Plus size={14} /> Add Bank Account
                    </div>
                  ) : (
                    <div className="add-form">
                      <div className="add-form-title">New Bank Account</div>
                      <div className="add-form-grid">
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Bank Name *"
                          value={newBankAccount.bank_name}
                          onChange={e => setNewBankAccount({ ...newBankAccount, bank_name: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Account Name"
                          value={newBankAccount.account_name}
                          onChange={e => setNewBankAccount({ ...newBankAccount, account_name: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="Account Number *"
                          value={newBankAccount.account_number}
                          onChange={e => setNewBankAccount({ ...newBankAccount, account_number: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="IBAN"
                          value={newBankAccount.iban}
                          onChange={e => setNewBankAccount({ ...newBankAccount, iban: e.target.value })}
                        />
                        <input
                          type="text"
                          className="field-input"
                          placeholder="SWIFT Code"
                          value={newBankAccount.swift_code}
                          onChange={e => setNewBankAccount({ ...newBankAccount, swift_code: e.target.value })}
                        />
                        <select
                          className="field-select"
                          value={newBankAccount.currency}
                          onChange={e => setNewBankAccount({ ...newBankAccount, currency: e.target.value })}
                        >
                          {currenciesData.map(c => <option key={c.currency_name} value={c.currency_name}>{c.currency_name}</option>)}
                        </select>
                      </div>
                      <div className="customer-checkbox-group">
                        <label className="customer-checkbox">
                          <input
                            type="checkbox"
                            checked={newBankAccount.is_primary_account}
                            onChange={e => setNewBankAccount({ ...newBankAccount, is_primary_account: e.target.checked })}
                          />
                          <span>Primary Account</span>
                        </label>
                      </div>
                      <div className="add-form-actions">
                        <button className="add-form-btn add-form-btn-secondary" onClick={() => setShowAddBankAccount(false)}>
                          Cancel
                        </button>
                        <button className="add-form-btn add-form-btn-primary" onClick={handleAddBankAccount}>
                          Add Bank Account
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === "Activity" && (
              <div className="info-card">
                <div className="card-header"><div className="card-header-left"><Activity size={20} color="#099268" /><h3>Activity Log</h3></div></div>
                <div className="card-body">
                  {activitiesLoading && <div className="spinner" style={{ width: 32, height: 32 }} />}
                  {!activitiesLoading && activities.length === 0 && <div className="empty-state">No activity recorded yet.</div>}
                  {activities.map((a, idx) => {
                    let displayDescription = '';
                    switch (a.action) {
                      case 'CREATE': displayDescription = 'created this customer'; break;
                      case 'UPDATE': displayDescription = 'updated customer information'; break;
                      case 'ADDRESS_ADD': displayDescription = 'added an address'; break;
                      case 'ADDRESS_EDIT': displayDescription = 'edited an address'; break;
                      case 'ADDRESS_DELETE': displayDescription = 'deleted an address'; break;
                      case 'CONTACT_ADD': displayDescription = 'added a contact'; break;
                      case 'CONTACT_EDIT': displayDescription = 'edited a contact'; break;
                      case 'CONTACT_DELETE': displayDescription = 'deleted a contact'; break;
                      case 'DOCUMENT_ADD': displayDescription = 'uploaded a document'; break;
                      case 'DOCUMENT_EDIT': displayDescription = 'edited a document'; break;
                      case 'DOCUMENT_DELETE': displayDescription = 'deleted a document'; break;
                      case 'BANK_ADD': displayDescription = 'added a bank account'; break;
                      case 'BANK_EDIT': displayDescription = 'edited a bank account'; break;
                      case 'BANK_DELETE': displayDescription = 'deleted a bank account'; break;
                      default: displayDescription = a.description || 'made a change';
                    }
                    return (
                      <div key={idx} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0fdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Clock size={14} color="#099268" />
                        </div>
                        <div>
                          <div>
                            <strong>{a.user_email === currentUserEmail ? 'You' : a.user_email}</strong>
                            <span style={{ color: '#64748b' }}> {displayDescription}</span>
                          </div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                            {timeAgo(a.created_at)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <AddressModal isOpen={showAddressModal} onClose={() => setShowAddressModal(false)} onSubmit={handleSaveAddress} initialData={editingAddress} isEditing={!!editingAddress} />
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <CreateContact isModal={true} onClose={() => setShowContactModal(false)} onSuccess={handleSaveContact} initialData={editingContact} />
      )}

      {/* Sub-modals */}
      {activeSubModal === 'new-territory' && (
        <NewTerritoryPage isOpen={true} onClose={closeSubModal} onSuccess={async (newTerritoryName) => { await fetchTerritories(); if (newTerritoryName) handleChange("territory", newTerritoryName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-campaign' && (
        <CampaignModal isOpen={true} onClose={closeSubModal} onSubmit={async (newCampaign) => { await fetchCampaigns(); if (newCampaign?.campaign_name) handleChange("campaign", newCampaign.campaign_name); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-currency' && (
        <CurrencyCreateForm isOpen={true} onClose={closeSubModal} onSuccess={async (newCurrencyName) => { await fetchCurrencies(); const name = typeof newCurrencyName === "string" ? newCurrencyName : newCurrencyName?.currency_name; if (name) handleChange("currency", name); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-sales-stage' && (
        <SalesStageModal isOpen={true} onClose={closeSubModal} isEditing={false} editingStage={null} onSuccess={async (newName) => { await fetchSalesStages(); if (newName) handleChange("sales_stage", newName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-tax-category' && (
        <TaxCategoryModal isOpen={true} onClose={closeSubModal} onSubmit={async (newTaxCategory) => { await fetchTaxCategories(); if (newTaxCategory?.title) handleChange("tax_category", newTaxCategory.title); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {activeSubModal === 'new-payment-terms-template' && (
        <PaymentTermsTemplateModal isOpen={true} onClose={closeSubModal} onSuccess={async (newTemplate) => { await fetchPaymentTermsTemplates(); if (newTemplate?.template_name) handleChange("payment_terms_template", newTemplate.template_name); closeSubModal(); }} isEditing={false} initialData={null} />
      )}

      {activeSubModal === 'new-salutation' && (
        <AddSalutation isOpen={true} onClose={closeSubModal} onSuccess={async (newSalutationName) => { await fetchSalutations(); if (newSalutationName) handleChange("salutation", newSalutationName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-customer-group' && (
        <CustomerGroupModal isOpen={true} onClose={closeSubModal} onSubmit={async (newGroup) => { await fetchCustomerGroups(); if (newGroup?.group_name) handleChange("customer_group", newGroup.group_name); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {activeSubModal === 'new-gender' && (
        <NewGenderPage isOpen={true} onClose={closeSubModal} onSuccess={async (newGenderName) => { await fetchGenders(); if (newGenderName) handleChange("gender", newGenderName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-lead-source' && (
        <NewSourcePage isOpen={true} onClose={closeSubModal} onSuccess={async (newSourceName) => { await fetchSources(); if (newSourceName) handleChange("lead_source", newSourceName); closeSubModal(); }} />
      )}

      {activeSubModal === 'new-price-list' && (
        <PriceListModal isOpen={true} onClose={closeSubModal} onSubmit={async (newPriceList) => { await fetchPriceLists(); if (newPriceList?.price_list_name) handleChange("price_list", newPriceList.price_list_name); closeSubModal(); }} initialData={null} isEditing={false} />
      )}

      {/* Advanced Search Modal */}
      {activeAdvSearch && (
        <AdvancedSearchModal
          title={activeAdvSearch.replace(/_/g, " ")}
          options={
            activeAdvSearch === "territory" ? territoriesData.map(t => t.territory_name) :
              activeAdvSearch === "currency" ? currenciesData.map(c => c.currency_name) :
                activeAdvSearch === "lead_source" ? sourcesData :
                  activeAdvSearch === "sales_stage" ? salesStagesData.map(s => s.name) :
                    activeAdvSearch === "tax_category" ? taxCategoriesData.map(tc => tc.title) :
                      activeAdvSearch === "customer_group" ? customerGroupsData.map(g => g.group_name) :
                        activeAdvSearch === "price_list" ? priceListsData.map(pl => pl.price_list_name) :
                          activeAdvSearch === "campaign" ? campaignsData.map(c => c.campaign_name) :
                            activeAdvSearch === "salutation" ? salutationsData.map(s => s.name) :
                              activeAdvSearch === "gender" ? gendersData.map(g => g.name) :
                                activeAdvSearch === "payment_terms_template" ? paymentTermsTemplatesData.map(t => t.template_name) :
                                  activeAdvSearch === "address" ? linkedAddressesData.map(a => `${a.address_type}: ${a.address_line1 || a.building_name || ''}, ${a.city || ''}`) :
                                    []
          }
          onSelect={(val) => {
            if (activeAdvSearch === "address") {
              const address = linkedAddressesData.find(a => `${a.address_type}: ${a.address_line1 || a.building_name || ''}, ${a.city || ''}` === val);
              if (address) {
                handleChange("primary_address_id", address.id);
                handleChange("primary_address_text", `${address.address_line1 || address.building_name || ''} ${address.city || ''}`);
              }
            } else {
              handleChange(activeAdvSearch, val);
            }
            closeSubModal();
          }}
          onClose={closeSubModal}
        />
      )}

      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Customer"
        onSave={() => customerCustom.refresh()}
      />
    </div>
  );
}


