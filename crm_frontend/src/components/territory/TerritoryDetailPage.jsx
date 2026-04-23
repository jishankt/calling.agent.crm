// src/pages/territories/TerritoryDetailPage.jsx
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  .page-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f8f9fa;
    color: #1a1a1a;
    font-size: 15px;
  }

  /* ── Top bar ── */
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    height: 70px;
    background: white;
    border-bottom: 1px solid #e5e7eb;
    flex-shrink: 0;
  }

  .top-bar-left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .back-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #6b7280;
    padding: 8px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    transition: all 0.2s;
  }
  .back-btn:hover { background: #f3f4f6; color: #374151; }

  .breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: #6b7280;
  }
  .breadcrumb-item { cursor: pointer; }
  .breadcrumb-item:hover { color: #111827; text-decoration: underline; }
  .breadcrumb-sep { color: #d1d5db; }

  .page-title {
    font-size: 24px;
    font-weight: 600;
    color: #111827;
  }

  .not-saved-badge {
    font-size: 13px;
    color: #e67e22;
    background: #fef3e2;
    border: 1px solid #f8d9a0;
    border-radius: 6px;
    padding: 4px 12px;
    margin-left: 12px;
  }

  .top-bar-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .nav-btn {
    width: 36px;
    height: 36px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  .nav-btn:hover { background: #f3f4f6; }

  .save-btn {
    background: #111827;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 10px 28px;
    height: 42px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.2s;
  }
  .save-btn:hover { background: #1f2937; }
  .save-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  /* ── Body layout ── */
  .body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── Left Sidebar ── */
  .left-sidebar {
    width: 280px;
    flex-shrink: 0;
    background: white;
    border-right: 1px solid #e5e7eb;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .meta-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    cursor: pointer;
    transition: background 0.15s;
    border-bottom: 1px solid #f1f3f5;
  }
  .meta-item:hover { background: #f8f9fa; }

  .meta-item-left {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #6b7280;
    font-size: 14px;
  }

  .meta-add-btn {
    background: none;
    border: none;
    cursor: pointer;
    color: #9ca3af;
    padding: 4px;
    display: flex;
    align-items: center;
    border-radius: 4px;
  }
  .meta-add-btn:hover { color: #374151; }

  .meta-divider {
    height: 1px;
    background: #f1f3f5;
    margin: 12px 20px;
  }

  .meta-footer {
    padding: 20px;
    border-top: 1px solid #e5e7eb;
    margin-top: auto;
  }

  .meta-counts {
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 14px;
    color: #6b7280;
    margin-bottom: 16px;
  }

  .meta-count-item {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .meta-count-item:hover { color: #374151; }

  .follow-btn {
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 6px 16px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
    font-family: inherit;
    transition: background 0.15s;
  }
  .follow-btn:hover { background: #f3f4f6; }

  .meta-audit {
    font-size: 12px;
    color: #9ca3af;
    line-height: 1.8;
    margin-top: 12px;
  }

  /* ── Main Content ── */
  .main-content {
    flex: 1;
    overflow-y: auto;
    padding: 32px 40px;
  }

  .two-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    margin-bottom: 48px;
    background: white;
    padding: 28px 32px;
    border-radius: 16px;
    border: 1px solid #e5e7eb;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group label {
    font-size: 14px;
    font-weight: 600;
    color: #374151;
  }

  .form-hint {
    font-size: 12px;
    color: #9ca3af;
    margin-top: 4px;
  }

  .form-input {
    width: 100%;
    height: 44px;
    padding: 0 16px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-size: 15px;
    font-family: inherit;
    color: #111827;
    background: white;
    outline: none;
    transition: all 0.2s;
  }
  .form-input:focus {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99,102,241,0.08);
  }

  .checkbox-group {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
  }
  .checkbox-group input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #6366f1;
  }

  /* Targets Table */
  .targets-section {
    background: white;
    border-radius: 16px;
    border: 1px solid #e5e7eb;
    margin-bottom: 48px;
    overflow: hidden;
  }

  .section-header {
    padding: 20px 24px;
    border-bottom: 1px solid #e5e7eb;
  }

  .section-header h3 {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
    margin-bottom: 4px;
  }

  .section-header p {
    font-size: 13px;
    color: #6b7280;
  }

  .targets-table {
    width: 100%;
    border-collapse: collapse;
  }

  .targets-table th {
    text-align: left;
    padding: 14px 16px;
    font-size: 13px;
    font-weight: 600;
    color: #6b7280;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }

  .targets-table td {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f3f5;
  }

  .target-input {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border: 1.5px solid #e5e7eb;
    border-radius: 8px;
    font-size: 14px;
    font-family: inherit;
  }
  .target-input:focus {
    outline: none;
    border-color: #6366f1;
  }

  .action-btns {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .delete-row-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    transition: all 0.2s;
    color: #dc2626;
  }
  .delete-row-btn:hover { background: #fef2f2; }

  .add-row-btn {
    margin: 20px 24px;
    padding: 10px 20px;
    background: white;
    border: 1.5px dashed #cbd5e1;
    border-radius: 10px;
    color: #6366f1;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.2s;
  }
  .add-row-btn:hover {
    background: #f8f9fa;
    border-color: #6366f1;
  }

  /* Activity Section */
  .activity-section {
    background: white;
    border-radius: 16px;
    border: 1px solid #e5e7eb;
    overflow: hidden;
  }

  .activity-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #e5e7eb;
  }

  .activity-header h3 {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
  }

  .new-email-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    color: #374151;
    transition: all 0.2s;
  }
  .new-email-btn:hover { background: #f3f4f6; }

  .activity-list {
    padding: 20px 24px;
    list-style: none;
  }

  .activity-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 0;
    font-size: 14px;
    color: #374151;
    border-bottom: 1px solid #f1f3f5;
  }
  .activity-item:last-child { border-bottom: none; }

  .activity-dot {
    width: 6px;
    height: 6px;
    background: #9ca3af;
    border-radius: 50%;
  }

  .activity-time {
    color: #9ca3af;
    font-size: 12px;
    margin-left: auto;
  }

  .empty-state {
    text-align: center;
    padding: 60px 24px;
    color: #9ca3af;
    font-size: 14px;
  }

  .error-banner {
    background: #fef2f2;
    color: #dc2626;
    padding: 14px 20px;
    border-radius: 10px;
    margin-bottom: 24px;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .loading-spinner {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }
  .spinner {
    border: 3px solid #e5e7eb;
    border-top: 3px solid #6366f1;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .required-star { color: #dc2626; margin-left: 4px; }
`;

const ChevronLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6" /></svg>;
const ChevronRight = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6" /></svg>;
const PrintIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></svg>;
const MoreIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></svg>;
const PlusIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const UserIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>;
const AttachIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>;
const TagIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></svg>;
const ShareIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></svg>;
const HeartIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>;
const CommentIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
const DeleteIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M10 11v5M14 11v5" /></svg>;
const EmailIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${mins} min ago`;
};

// Searchable Dropdown Component
function SearchableDropdown({ options, value, onChange, placeholder, loading = false }) {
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

  const filteredOptions = options.filter(opt =>
    opt?.toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const handleSelect = (opt) => {
    onChange(opt);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        ref={inputRef}
        type="text"
        className="form-input"
        value={searchTerm || value || ""}
        onClick={() => !loading && setIsOpen(true)}
        onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
        placeholder={loading ? "Loading..." : placeholder}
        disabled={loading}
      />
      {isOpen && !loading && (
        <div className="dropdown-list" ref={dropdownRef} style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "white", border: "1.5px solid #e5e7eb", borderRadius: "10px", marginTop: "6px", maxHeight: "280px", overflowY: "auto", zIndex: 100, boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }}>
          <input
            type="text"
            className="form-input"
            style={{ margin: "8px", width: "calc(100% - 16px)", height: "38px" }}
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map(opt => (
              <div key={opt} className="dropdown-item" style={{ padding: "12px 16px", cursor: "pointer", fontSize: "14px" }} onClick={() => handleSelect(opt)}>
                {opt}
              </div>
            ))
          ) : (
            <div className="dropdown-item" style={{ padding: "12px 16px", color: "#9ca3af" }}>No options found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function TerritoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [territory, setTerritory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [territoryName, setTerritoryName] = useState("");
  const [parentTerritory, setParentTerritory] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [territoryManager, setTerritoryManager] = useState("");
  const [targets, setTargets] = useState([]);
  
  // Dropdown options
  const [parentOptions, setParentOptions] = useState([]);
  const [parentLoading, setParentLoading] = useState(false);
  const [allTerritories, setAllTerritories] = useState([]);
  
  // Activity
  const [activities, setActivities] = useState([]);
  
  const userEmail = localStorage.getItem("user_email") || "user@company.com";

  useEffect(() => {
    fetchTerritory();
    fetchParentOptions();
  }, [id]);

  const fetchTerritory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTerritory(data);
        setTerritoryName(data.territory_name);
        setParentTerritory(data.parent_territory || "");
        setIsGroup(data.is_group);
        setTerritoryManager(data.territory_manager || "");
        setTargets(data.targets || []);
        
        setActivities([
          { action: "created", time: data.created_at, user: userEmail },
          ...(data.updated_at ? [{ action: "edited", time: data.updated_at, user: userEmail }] : [])
        ]);
      } else {
        throw new Error("Failed to fetch territory");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchParentOptions = async () => {
    setParentLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAllTerritories(data);
        const groupTerritories = data.filter(t => t.is_group === true && t.id !== parseInt(id)).map(t => t.territory_name);
        setParentOptions(groupTerritories);
      }
    } catch (err) {
      console.error("Failed to fetch parent options:", err);
    } finally {
      setParentLoading(false);
    }
  };

  const handleChange = (field, value) => {
    switch(field) {
      case 'territoryName': setTerritoryName(value); break;
      case 'parentTerritory': setParentTerritory(value); break;
      case 'isGroup': setIsGroup(value); break;
      case 'territoryManager': setTerritoryManager(value); break;
      default: break;
    }
    setIsDirty(true);
  };

  const updateTargetField = (index, field, value) => {
    const updatedTargets = [...targets];
    updatedTargets[index][field] = value;
    setTargets(updatedTargets);
    setIsDirty(true);
  };

  const deleteTargetRow = async (index) => {
    if (window.confirm("Are you sure you want to delete this target?")) {
      const updatedTargets = targets.filter((_, i) => i !== index);
      setTargets(updatedTargets);
      setIsDirty(true);
      
      // Save to database immediately
      await saveTargetsToDatabase(updatedTargets);
    }
  };

  const saveTargetsToDatabase = async (newTargets) => {
    try {
      const token = localStorage.getItem('access_token');
      
      const payload = {
        territory_name: territoryName,
        parent_territory: parentTerritory || null,
        is_group: isGroup,
        territory_manager: territoryManager || null,
        targets: newTargets.map(t => ({
          item_group: t.item_group || null,
          fiscal_year: t.fiscal_year,
          target_qty: t.target_qty === "" ? 0 : (t.target_qty || 0),
          target_amount: t.target_amount === "" ? 0 : (t.target_amount || 0),
          target_distribution: t.target_distribution
        }))
      };
      
      const response = await fetch(`${API_BASE_URL}/api/territories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Failed to save targets");
      }
      
      setIsDirty(false);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const addTargetRow = () => {
    const newTarget = {
      id: Date.now(),
      item_group: "",
      fiscal_year: "",
      target_qty: "",
      target_amount: "",
      target_distribution: ""
    };
    setTargets([...targets, newTarget]);
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('access_token');
      
      const payload = {
        territory_name: territoryName,
        parent_territory: parentTerritory || null,
        is_group: isGroup,
        territory_manager: territoryManager || null,
        targets: targets.map(t => ({
          item_group: t.item_group || null,
          fiscal_year: t.fiscal_year,
          target_qty: t.target_qty === "" ? 0 : (t.target_qty || 0),
          target_amount: t.target_amount === "" ? 0 : (t.target_amount || 0),
          target_distribution: t.target_distribution
        }))
      };
      
      const response = await fetch(`${API_BASE_URL}/api/territories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Failed to update territory");
      }
      
      setIsDirty(false);
      fetchTerritory(); // Refresh to get latest data
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const getCurrentIndex = () => {
    return allTerritories.findIndex(t => t.id === parseInt(id));
  };

  const navigatePrev = () => {
    const currentIndex = getCurrentIndex();
    if (currentIndex > 0) {
      navigate(`/territories/${allTerritories[currentIndex - 1].id}`);
    }
  };

  const navigateNext = () => {
    const currentIndex = getCurrentIndex();
    if (currentIndex < allTerritories.length - 1) {
      navigate(`/territories/${allTerritories[currentIndex + 1].id}`);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="loading-spinner"><div className="spinner" /></div>
      </>
    );
  }

  const createdTime = territory?.created_at ? timeAgo(territory.created_at) : '';
  const updatedTime = territory?.updated_at ? timeAgo(territory.updated_at) : '';

  return (
    <>
      <style>{css}</style>
      <div className="page-container">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="top-bar-left">
            <button className="back-btn" onClick={() => navigate("/territories")}>
              <ChevronLeft />
            </button>
            <div className="breadcrumb">
              <span className="breadcrumb-item" onClick={() => navigate("/territories")}>Selling</span>
              <span className="breadcrumb-sep">›</span>
              <span className="breadcrumb-item" onClick={() => navigate("/territories")}>Territory</span>
              <span className="breadcrumb-sep">›</span>
              <span className="breadcrumb-item">{territoryName}</span>
            </div>
            <h1 className="page-title">{territoryName}</h1>
            {isDirty && <span className="not-saved-badge">Not Saved</span>}
          </div>
          <div className="top-bar-right">
            <button className="nav-btn" onClick={navigatePrev}><ChevronLeft /></button>
            <button className="nav-btn" onClick={navigateNext}><ChevronRight /></button>
            <button className="nav-btn" onClick={() => window.print()}><PrintIcon /></button>
            <button className="nav-btn"><MoreIcon /></button>
            <button className="save-btn" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="body-wrap">
          {/* Left Sidebar */}
          <div className="left-sidebar">
            <div className="meta-item">
              <div className="meta-item-left"><UserIcon /> Assigned To</div>
              <button className="meta-add-btn"><PlusIcon /></button>
            </div>
            <div className="meta-item">
              <div className="meta-item-left"><AttachIcon /> Attachments</div>
              <button className="meta-add-btn"><PlusIcon /></button>
            </div>
            <div className="meta-item">
              <div className="meta-item-left"><TagIcon /> Tags</div>
              <button className="meta-add-btn"><PlusIcon /></button>
            </div>
            <div className="meta-divider" />
            <div className="meta-item">
              <div className="meta-item-left"><ShareIcon /> Share</div>
              <button className="meta-add-btn"><PlusIcon /></button>
            </div>
            <div className="meta-footer">
              <div className="meta-counts">
                <span className="meta-count-item"><HeartIcon /> 0</span>
                <span style={{ color: '#d1d5db' }}>·</span>
                <span className="meta-count-item"><CommentIcon /> 0</span>
                <button className="follow-btn">FOLLOW</button>
              </div>
              <div className="meta-audit">
                {updatedTime && <div>{userEmail} last edited this · {updatedTime}</div>}
                {createdTime && <div>{userEmail} created this · {createdTime}</div>}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="main-content">
            {error && (
              <div className="error-banner">
                <span>{error}</span>
                <button className="error-close" onClick={() => setError("")}>×</button>
              </div>
            )}

            {/* Two Column Form */}
            <div className="two-col-grid">
              <div>
                <div className="form-group">
                  <label>Parent Territory</label>
                  <SearchableDropdown
                    options={parentOptions}
                    value={parentTerritory}
                    onChange={(val) => handleChange('parentTerritory', val)}
                    placeholder="Select parent territory..."
                    loading={parentLoading}
                  />
                </div>
                <div className="checkbox-group">
                  <input type="checkbox" id="isGroup" checked={isGroup} onChange={(e) => handleChange('isGroup', e.target.checked)} />
                  <label htmlFor="isGroup">Is Group</label>
                </div>
              </div>
              <div>
                <div className="form-group">
                  <label>Territory Manager</label>
                  <input type="text" className="form-input" value={territoryManager} onChange={(e) => handleChange('territoryManager', e.target.value)} placeholder="Enter territory manager name" />
                  <div className="form-hint">For reference</div>
                </div>
              </div>
            </div>

            {/* Territory Targets Section */}
            <div className="targets-section">
              <div className="section-header">
                <h3>Territory Targets</h3>
                <p>Set Item Group-wise budgets on this Territory. You can also include seasonality by setting the Distribution.</p>
              </div>

              {targets.length > 0 ? (
                <table className="targets-table">
                  <thead>
                    <tr>
                      <th style={{ width: "60px" }}>No.</th>
                      <th>Item Group</th>
                      <th>Fiscal Year <span className="required-star">*</span></th>
                      <th>Target Qty</th>
                      <th>Target Amount</th>
                      <th>Target Distribution <span className="required-star">*</span></th>
                      <th style={{ width: "60px" }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {targets.map((target, index) => (
                      <tr key={target.id}>
                        <td>{index + 1}</td>
                        <td>
                          <input
                            type="text"
                            className="target-input"
                            value={target.item_group || ""}
                            onChange={(e) => updateTargetField(index, "item_group", e.target.value)}
                            placeholder="Enter item group"
                          />
                        </td>
                        <td>
                          <select
                            className="target-input"
                            value={target.fiscal_year || ""}
                            onChange={(e) => updateTargetField(index, "fiscal_year", e.target.value)}
                          >
                            <option value="">Select Fiscal Year</option>
                            <option value="2024-25">2024-25</option>
                            <option value="2025-26">2025-26</option>
                            <option value="2026-27">2026-27</option>
                            <option value="2027-28">2027-28</option>
                            <option value="2028-29">2028-29</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            className="target-input"
                            value={target.target_qty === "" ? "" : target.target_qty}
                            onChange={(e) => updateTargetField(index, "target_qty", e.target.value === "" ? "" : parseFloat(e.target.value))}
                            placeholder="0"
                            step="any"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="target-input"
                            value={target.target_amount === "" ? "" : target.target_amount}
                            onChange={(e) => updateTargetField(index, "target_amount", e.target.value === "" ? "" : parseFloat(e.target.value))}
                            placeholder="0.00"
                            step="any"
                          />
                        </td>
                        <td>
                          <select
                            className="target-input"
                            value={target.target_distribution || ""}
                            onChange={(e) => updateTargetField(index, "target_distribution", e.target.value)}
                          >
                            <option value="">Select Distribution</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Quarterly">Quarterly</option>
                            <option value="Yearly">Yearly</option>
                            <option value="Seasonal">Seasonal</option>
                          </select>
                        </td>
                        <td>
                          <button
                            className="delete-row-btn"
                            onClick={() => deleteTargetRow(index)}
                          >
                            <DeleteIcon />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">No Data</div>
              )}

              <button className="add-row-btn" onClick={addTargetRow}>
                <PlusIcon /> Add Row
              </button>
            </div>

            {/* Activity Section */}
            <div className="activity-section">
              <div className="activity-header">
                <h3>Activity</h3>
                <button className="new-email-btn"><EmailIcon /> + New Email</button>
              </div>
              <div className="activity-list">
                {activities.length > 0 ? (
                  activities.map((activity, idx) => (
                    <div key={idx} className="activity-item">
                      <div className="activity-dot"></div>
                      <span>{activity.user} {activity.action} this</span>
                      <span className="activity-time">· {timeAgo(activity.time)}</span>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">No activity yet</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}