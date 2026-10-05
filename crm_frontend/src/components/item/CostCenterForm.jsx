import { useState, useEffect, useRef } from "react";
import {
    Tag,
    AlertCircle,
    CheckCircle2,
    Save,
    X,
    FolderPlus
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CostCenterForm({ isOpen, onClose, onSuccess }) {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

    const [formData, setFormData] = useState({
        cost_center_name: "",
        cost_center_number: "",
        parent_cost_center_id: null,
        company_id: "",
        is_group: false,
        disabled: false
    });

    const [costCenters, setCostCenters] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Dropdown open states for custom selectors
    const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
    const [isParentDropdownOpen, setIsParentDropdownOpen] = useState(false);
    const [companySearch, setCompanySearch] = useState("");
    const [parentSearch, setParentSearch] = useState("");

    const companyRef = useRef(null);
    const parentRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            try {
                // Fetch companies
                const compRes = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                let compList = [];
                if (compRes.ok) {
                    const data = await compRes.json();
                    compList = Array.isArray(data) ? data : data.data || [];
                    setCompanies(compList);
                    if (compList.length > 0) {
                        setFormData(prev => ({ ...prev, company_id: compList[0].id }));
                    }
                }

                // Fetch cost centers
                const ccRes = await fetch(`${API_BASE_URL}/cost-centers?limit=500`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (ccRes.ok) {
                    const data = await ccRes.json();
                    setCostCenters(Array.isArray(data) ? data : []);
                }
            } catch (e) {
                console.error("Failed to fetch initial references:", e);
            }
        };

        fetchData();
    }, [isOpen, token]);

    // Close dropdowns on outside click
    useEffect(() => {
        const handler = (e) => {
            if (companyRef.current && !companyRef.current.contains(e.target)) {
                setIsCompanyDropdownOpen(false);
            }
            if (parentRef.current && !parentRef.current.contains(e.target)) {
                setIsParentDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    if (!isOpen) return null;

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (!formData.cost_center_name.trim()) {
            setError("Cost Center Name is required");
            return;
        }
        if (!formData.company_id) {
            setError("Company is required");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                cost_center_name: formData.cost_center_name.trim(),
                cost_center_number: formData.cost_center_number?.trim() || null,
                parent_cost_center_id: formData.parent_cost_center_id,
                company_id: formData.company_id,
                is_group: formData.is_group,
                disabled: formData.disabled
            };

            const res = await fetch(`${API_BASE_URL}/cost-centers`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const saved = await res.json();
                setSuccess("Cost Center created successfully!");
                setTimeout(() => {
                    onSuccess?.(saved);
                }, 1000);
            } else {
                const errData = await res.json();
                setError(errData.detail || "Failed to create cost center");
            }
        } catch (err) {
            console.error("Save error:", err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const filteredCompanies = companies.filter(c =>
        c.company_name.toLowerCase().includes(companySearch.toLowerCase())
    );

    const filteredParents = costCenters.filter(cc =>
        cc.cost_center_name.toLowerCase().includes(parentSearch.toLowerCase())
    );

    const selectedCompany = companies.find(c => c.id === formData.company_id);
    const selectedParent = costCenters.find(cc => cc.id === formData.parent_cost_center_id);

    return (
        <div className="cc-modal-backdrop">
            <style>{`
                .cc-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 23, 42, 0.3);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 2000;
                    font-family: 'DM Sans', -apple-system, sans-serif;
                }
                .cc-modal-window {
                    background: #ffffff;
                    width: 520px;
                    border-radius: 20px;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                    border: 1px solid #f1f5f9;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    animation: ccModalEnter 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
                @keyframes ccModalEnter {
                    from { opacity: 0; transform: scale(0.95) translateY(10px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }
                .cc-modal-header {
                    padding: 20px 24px;
                    border-bottom: 1px solid #f1f5f9;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .cc-modal-title-area {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .cc-icon-circle {
                    width: 36px;
                    height: 36px;
                    border-radius: 10px;
                    background: #ecfdf5;
                    color: #059669;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .cc-modal-title {
                    font-size: 18px;
                    font-weight: 700;
                    color: #0f172a;
                    margin: 0;
                }
                .cc-close-btn {
                    background: none;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 4px;
                    border-radius: 6px;
                    transition: all 0.2s;
                }
                .cc-close-btn:hover {
                    color: #475569;
                    background: #f8fafc;
                }
                .cc-modal-body {
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    max-height: 480px;
                    overflow-y: auto;
                }
                .cc-alert {
                    padding: 12px 16px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 13px;
                }
                .cc-alert-error {
                    background: #fef2f2;
                    color: #991b1b;
                    border: 1px solid #fee2e2;
                }
                .cc-alert-success {
                    background: #f0fdf4;
                    color: #166534;
                    border: 1px solid #dcfce7;
                }
                .cc-input-group {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }
                .cc-input-label {
                    font-size: 13px;
                    font-weight: 600;
                    color: #475569;
                }
                .cc-input-label-req::after {
                    content: " *";
                    color: #ef4444;
                }
                .cc-text-input {
                    height: 44px;
                    border-radius: 10px;
                    border: 1.5px solid #e2e8f0;
                    padding: 0 14px;
                    font-size: 14px;
                    color: #1e293b;
                    outline: none;
                    transition: all 0.2s;
                }
                .cc-text-input:focus {
                    border-color: #059669;
                    box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1);
                }
                .cc-checkbox-row {
                    display: flex;
                    gap: 20px;
                    padding: 4px 0;
                }
                .cc-checkbox-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    font-size: 12px;
                    color: #334155;
                    cursor: pointer;
                    user-select: none;
                }
                .cc-checkbox-label input {
                    width: 14px;
                    height: 14px;
                    accent-color: #059669;
                    cursor: pointer;
                    margin: 0;
                }
                
                /* Custom Dropdowns */
                .cc-select-wrapper {
                    position: relative;
                }
                .cc-select-trigger {
                    height: 44px;
                    border-radius: 10px;
                    border: 1.5px solid #e2e8f0;
                    padding: 0 14px;
                    font-size: 14px;
                    color: #1e293b;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: #ffffff;
                    cursor: pointer;
                    user-select: none;
                }
                .cc-select-trigger:focus {
                    border-color: #059669;
                }
                .cc-select-dropdown {
                    position: absolute;
                    top: calc(100% + 4px);
                    left: 0;
                    right: 0;
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
                    z-index: 10;
                    padding: 6px;
                    max-height: 200px;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .cc-select-search {
                    height: 36px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    padding: 0 10px;
                    margin-bottom: 4px;
                    font-size: 13px;
                    outline: none;
                }
                .cc-select-option {
                    padding: 8px 12px;
                    font-size: 13px;
                    border-radius: 8px;
                    cursor: pointer;
                    color: #334155;
                    transition: all 0.15s;
                }
                .cc-select-option:hover {
                    background: #f1f5f9;
                }
                .cc-select-option-selected {
                    background: #ecfdf5;
                    color: #047857;
                    font-weight: 600;
                }
                
                .cc-modal-footer {
                    padding: 16px 24px;
                    border-top: 1px solid #f1f5f9;
                    background: #f8fafc;
                    display: flex;
                    justify-content: flex-end;
                    gap: 12px;
                }
                .cc-btn {
                    padding: 10px 20px;
                    border-radius: 10px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                }
                .cc-btn-cancel {
                    background: #ffffff;
                    border: 1.5px solid #e2e8f0;
                    color: #475569;
                }
                .cc-btn-cancel:hover {
                    background: #f1f5f9;
                }
                .cc-btn-save {
                    background: #059669;
                    border: none;
                    color: #ffffff;
                }
                .cc-btn-save:hover:not(:disabled) {
                    background: #047857;
                    transform: translateY(-1px);
                }
                .cc-btn-save:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
            `}</style>

            <div className="cc-modal-window" onClick={e => e.stopPropagation()}>
                <div className="cc-modal-header">
                    <div className="cc-modal-title-area">
                        <div className="cc-icon-circle">
                            <Tag size={18} />
                        </div>
                        <h3 className="cc-modal-title">New Cost Center</h3>
                    </div>
                    <button className="cc-close-btn" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="cc-modal-body">
                    {error && (
                        <div className="cc-alert cc-alert-error">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}
                    {success && (
                        <div className="cc-alert cc-alert-success">
                            <CheckCircle2 size={16} />
                            <span>{success}</span>
                        </div>
                    )}

                    <div className="cc-input-group">
                        <label className="cc-input-label cc-input-label-req">Cost Center Name</label>
                        <input
                            type="text"
                            className="cc-text-input"
                            value={formData.cost_center_name}
                            onChange={(e) => handleChange("cost_center_name", e.target.value)}
                            placeholder="e.g., Marketing, Sales, Admin"
                            disabled={loading}
                        />
                    </div>

                    <div className="cc-input-group">
                        <label className="cc-input-label">Cost Center Number</label>
                        <input
                            type="text"
                            className="cc-text-input"
                            value={formData.cost_center_number}
                            onChange={(e) => handleChange("cost_center_number", e.target.value)}
                            placeholder="Optional unique number"
                            disabled={loading}
                        />
                    </div>

                    <div className="cc-checkbox-row">
                        <label className="cc-checkbox-label">
                            <input
                                type="checkbox"
                                checked={formData.is_group}
                                onChange={(e) => handleChange("is_group", e.target.checked)}
                                disabled={loading}
                            />
                            <span>Is Group</span>
                        </label>
                        <label className="cc-checkbox-label">
                            <input
                                type="checkbox"
                                checked={formData.disabled}
                                onChange={(e) => handleChange("disabled", e.target.checked)}
                                disabled={loading}
                            />
                            <span>Disabled</span>
                        </label>
                    </div>

                    {/* Parent Cost Center Custom Dropdown */}
                    <div className="cc-input-group" ref={parentRef}>
                        <label className="cc-input-label">Parent Cost Center</label>
                        <div className="cc-select-wrapper">
                            <div
                                className="cc-select-trigger"
                                onClick={() => !loading && setIsParentDropdownOpen(!isParentDropdownOpen)}
                            >
                                <span>{selectedParent ? selectedParent.cost_center_name : "Select parent cost center..."}</span>
                                <span style={{ fontSize: "10px", color: "#64748b" }}>✕</span>
                            </div>
                            {isParentDropdownOpen && (
                                <div className="cc-select-dropdown">
                                    <input
                                        type="text"
                                        className="cc-select-search"
                                        placeholder="Search parent cost centers..."
                                        value={parentSearch}
                                        onChange={(e) => setParentSearch(e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                    />
                                    <div
                                        className={`cc-select-option ${formData.parent_cost_center_id === null ? "cc-select-option-selected" : ""}`}
                                        onClick={() => {
                                            handleChange("parent_cost_center_id", null);
                                            setIsParentDropdownOpen(false);
                                        }}
                                    >
                                        None
                                    </div>
                                    {filteredParents.map(cc => (
                                        <div
                                            key={cc.id}
                                            className={`cc-select-option ${formData.parent_cost_center_id === cc.id ? "cc-select-option-selected" : ""}`}
                                            onClick={() => {
                                                handleChange("parent_cost_center_id", cc.id);
                                                setIsParentDropdownOpen(false);
                                            }}
                                        >
                                            {cc.cost_center_name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Company Custom Dropdown */}
                    <div className="cc-input-group" ref={companyRef}>
                        <label className="cc-input-label cc-input-label-req">Company</label>
                        <div className="cc-select-wrapper">
                            <div
                                className="cc-select-trigger"
                                onClick={() => !loading && setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
                            >
                                <span>{selectedCompany ? selectedCompany.company_name : "Select company..."}</span>
                                <span style={{ fontSize: "10px", color: "#64748b" }}>✕</span>
                            </div>
                            {isCompanyDropdownOpen && (
                                <div className="cc-select-dropdown">
                                    <input
                                        type="text"
                                        className="cc-select-search"
                                        placeholder="Search companies..."
                                        value={companySearch}
                                        onChange={(e) => setCompanySearch(e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                    />
                                    {filteredCompanies.map(c => (
                                        <div
                                            key={c.id}
                                            className={`cc-select-option ${formData.company_id === c.id ? "cc-select-option-selected" : ""}`}
                                            onClick={() => {
                                                handleChange("company_id", c.id);
                                                setIsCompanyDropdownOpen(false);
                                            }}
                                        >
                                            {c.company_name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="cc-modal-footer">
                    <button className="cc-btn cc-btn-cancel" onClick={onClose} disabled={loading}>
                        Cancel
                    </button>
                    <button
                        className="cc-btn cc-btn-save"
                        onClick={handleSubmit}
                        disabled={loading || !formData.cost_center_name || !formData.company_id}
                    >
                        <Save size={16} />
                        <span>{loading ? "Saving..." : "Save"}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}