import { useState, useEffect } from "react";
import {
    X,
    CreditCard,
    Plus,
    Trash2,
    Building2,
    CheckCircle,
    AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
    mode_name: "",
    type: "",
    description: "",
    is_active: true,
    account_mappings: []  // CHANGED: from 'accounts' to 'account_mappings'
};

const INITIAL_ACCOUNT_ROW = {
    company_id: "",
    company_name: "",
    account_name: ""
};

export default function ModeOfPaymentModal({ isOpen, onClose, initialData, isEditing }) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [companies, setCompanies] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        if (isOpen) {
            if (initialData && isEditing) {
                setFormData({
                    mode_name: initialData.mode_name || "",
                    type: initialData.type || "",
                    description: initialData.description || "",
                    is_active: initialData.is_active !== undefined ? initialData.is_active : true,
                    account_mappings: initialData.account_mappings || [{ ...INITIAL_ACCOUNT_ROW }]  // CHANGED
                });
            } else {
                setFormData({
                    ...INITIAL_FORM,
                    account_mappings: [{ ...INITIAL_ACCOUNT_ROW }]  // CHANGED
                });
            }
            fetchCompanies();
            setError("");
            setSuccess("");
        }
    }, [isOpen, initialData, isEditing]);

    const fetchCompanies = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/companies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCompanies(data);
            }
        } catch (e) {
            console.error("Error fetching companies", e);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAccountChange = (index, field, value) => {
        const updatedMappings = [...formData.account_mappings];  // CHANGED
        updatedMappings[index][field] = value;

        if (field === 'company_id') {
            const selectedCompany = companies.find(c => c.id === value);
            if (selectedCompany) {
                updatedMappings[index].company_name = selectedCompany.company_name;
                console.log("Company selected:", selectedCompany.company_name); // Debug log
            }
        }

        setFormData(prev => ({ ...prev, account_mappings: updatedMappings }));  // CHANGED
    };

    const addAccountRow = () => {
        setFormData(prev => ({
            ...prev,
            account_mappings: [...prev.account_mappings, { ...INITIAL_ACCOUNT_ROW }]  // CHANGED
        }));
    };

    const removeAccountRow = (index) => {
        if (formData.account_mappings.length === 1) {  // CHANGED
            setError("At least one account row is required");
            return;
        }
        const updatedMappings = formData.account_mappings.filter((_, i) => i !== index);  // CHANGED
        setFormData(prev => ({ ...prev, account_mappings: updatedMappings }));  // CHANGED
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        // Only validate mode name is required
        if (!formData.mode_name.trim()) {
            setError("Mode of Payment name is required");
            setLoading(false);
            return;
        }

        // Filter out empty rows and ensure company_name is set
        const filteredMappings = formData.account_mappings  // CHANGED
            .filter(mapping => mapping.company_id || mapping.account_name)
            .map(mapping => {
                // If company_id exists but company_name is empty, try to find it
                if (mapping.company_id && !mapping.company_name) {
                    const company = companies.find(c => c.id === mapping.company_id);
                    if (company) {
                        mapping.company_name = company.company_name;
                    }
                }
                return mapping;
            });

        console.log("Saving payload:", {  // Debug log
            mode_name: formData.mode_name,
            type: formData.type,
            description: formData.description,
            is_active: formData.is_active,
            account_mappings: filteredMappings
        });

        try {
            const url = isEditing
                ? `${API_BASE_URL}/mode-of-payment/${initialData.id}`
                : `${API_BASE_URL}/mode-of-payment`;

            const method = isEditing ? "PUT" : "POST";

            const payload = {
                mode_name: formData.mode_name,
                type: formData.type,
                description: formData.description,
                is_active: formData.is_active,
                account_mappings: filteredMappings  // CHANGED: from 'accounts' to 'account_mappings'
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const result = await response.json();
                console.log("Saved successfully:", result); // Debug log
                setSuccess(isEditing ? "Mode of payment updated successfully!" : "Mode of payment created successfully!");
                setTimeout(() => {
                    onClose();
                }, 1500);
            } else {
                const errorData = await response.json();
                setError(errorData.detail || "Failed to save mode of payment");
            }
        } catch (err) {
            console.error(err);
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const paymentTypes = [
        { value: "Cash", label: "Cash" },
        { value: "Bank", label: "Bank" },
        { value: "General", label: "General" },
        { value: "Phone", label: "Phone" }
    ];

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .mode-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .mode-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: modeSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes modeSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .mode-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .mode-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .mode-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mode-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .mode-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .mode-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .mode-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .mode-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* Body */
        .mode-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .mode-body::-webkit-scrollbar {
          width: 6px;
        }
        .mode-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .mode-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Two column layout */
        .mode-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        /* Cards */
        .mode-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .mode-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .mode-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mode-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .mode-card-body {
          padding: 24px;
        }

        /* Form elements */
        .mode-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .mode-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .mode-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .mode-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .mode-input,
        .mode-select,
        .mode-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .mode-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .mode-input:focus,
        .mode-select:focus,
        .mode-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .mode-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        /* Checkbox */
        .mode-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e4e2f0;
          transition: all 0.15s;
        }

        .mode-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .mode-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .mode-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        /* Account Table */
        .accounts-section {
          margin-top: 16px;
        }

        .accounts-table-container {
          overflow-x: auto;
          margin-top: 12px;
        }

        .accounts-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .accounts-table th {
          text-align: left;
          padding: 12px 8px;
          background: #faf9fd;
          color: #6b6884;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e4e2f0;
        }

        .accounts-table td {
          padding: 8px;
          border-bottom: 1px solid #f0eef8;
        }

        .account-select,
        .account-input {
          width: 100%;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          outline: none;
        }

        .account-select:focus,
        .account-input:focus {
          border-color: #0e8a66;
        }

        .remove-row-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #e74c3c;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.15s;
          display: inline-flex;
          align-items: center;
        }

        .remove-row-btn:hover {
          background: #fee2e2;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 16px;
          background: #f5f4fb;
          border: 1.5px dashed #c0bde0;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #0e8a66;
          transition: all 0.15s;
        }

        .add-row-btn:hover {
          background: #edeaf8;
          border-color: #0e8a66;
        }

        /* Alert Messages */
        .mode-alert {
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
        }

        .mode-alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .mode-alert-success {
          background: #e0f2e9;
          color: #0a6b50;
          border: 1px solid #b4dfcf;
        }

        /* Footer */
        .mode-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .mode-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .mode-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .mode-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .mode-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .mode-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .mode-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .mode-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        hr {
          margin: 20px 0 16px 0;
          border: none;
          border-top: 1px solid #f0eef8;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .mode-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .mode-header {
            padding: 0 20px;
          }
          .mode-body {
            padding: 20px;
          }
          .mode-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .mode-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

            <div className="mode-overlay" onClick={onClose}>
                <div className="mode-modal" onClick={e => e.stopPropagation()}>
                    {/* Header */}
                    <div className="mode-header">
                        <div className="mode-header-left">
                            <div className="mode-header-icon">
                                <CreditCard size={18} />
                            </div>
                            <h2 className="mode-title">
                                {isEditing ? "Edit Mode of Payment" : "New Mode of Payment"}
                                <span className="mode-subtitle">· {isEditing ? "Modify payment method" : "Configure payment method"}</span>
                            </h2>
                        </div>
                        <button className="mode-close" onClick={onClose}>×</button>
                    </div>

                    {/* Body */}
                    <div className="mode-body">
                        <div className="mode-layout">
                            {/* Left Column - Basic Info */}
                            <div>
                                {/* Card 1: Basic Information */}
                                <div className="mode-card">
                                    <div className="mode-card-header">
                                        <div className="mode-card-number">1</div>
                                        <div className="mode-card-title">Basic Information</div>
                                    </div>
                                    <div className="mode-card-body">
                                        <div className="mode-grid">
                                            <div className="mode-group">
                                                <label className="mode-label mode-label-required">Mode of Payment</label>
                                                <input
                                                    type="text"
                                                    className="mode-input"
                                                    required
                                                    value={formData.mode_name}
                                                    onChange={e => handleChange("mode_name", e.target.value)}
                                                    placeholder="e.g., Bank Transfer, Credit Card, UPI"
                                                />
                                            </div>
                                            <div className="mode-group">
                                                <label className="mode-label">Type</label>
                                                <select
                                                    className="mode-select"
                                                    value={formData.type}
                                                    onChange={e => handleChange("type", e.target.value)}
                                                >
                                                    <option value="">Select type...</option>
                                                    {paymentTypes.map(type => (
                                                        <option key={type.value} value={type.value}>
                                                            {type.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="mode-group">
                                                <label className="mode-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_active}
                                                        onChange={e => handleChange("is_active", e.target.checked)}
                                                    />
                                                    <span>Enabled (Active)</span>
                                                </label>
                                            </div>
                                            <div className="mode-group">
                                                <label className="mode-label">Description</label>
                                                <textarea
                                                    className="mode-textarea"
                                                    rows="3"
                                                    value={formData.description}
                                                    onChange={e => handleChange("description", e.target.value)}
                                                    placeholder="Additional notes about this payment method..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Account Mapping */}
                            <div>
                                {/* Card 2: Account Mapping */}
                                <div className="mode-card">
                                    <div className="mode-card-header">
                                        <div className="mode-card-number">2</div>
                                        <div className="mode-card-title">Account Mapping</div>
                                    </div>
                                    <div className="mode-card-body">
                                        <div className="accounts-table-container">
                                            <table className="accounts-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: '30px' }}>#</th>
                                                        <th>Company</th>
                                                        <th>Default Account</th>
                                                        <th style={{ width: '40px' }}></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {formData.account_mappings.map((mapping, index) => (  // CHANGED
                                                        <tr key={index}>
                                                            <td style={{ textAlign: 'center', fontWeight: '500' }}>
                                                                {index + 1}
                                                            </td>
                                                            <td>
                                                                <select
                                                                    className="account-select"
                                                                    value={mapping.company_id}
                                                                    onChange={(e) => handleAccountChange(index, 'company_id', e.target.value)}
                                                                >
                                                                    <option value="">Select Company</option>
                                                                    {companies.map(company => (
                                                                        <option key={company.id} value={company.id}>
                                                                            {company.company_name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </td>
                                                            <td>
                                                                <input
                                                                    type="text"
                                                                    className="account-input"
                                                                    value={mapping.account_name}
                                                                    onChange={(e) => handleAccountChange(index, 'account_name', e.target.value)}
                                                                    placeholder="e.g., 1010 - Cash Account"
                                                                />
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="remove-row-btn"
                                                                    onClick={() => removeAccountRow(index)}
                                                                    title="Remove row"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        <button
                                            type="button"
                                            className="add-row-btn"
                                            onClick={addAccountRow}
                                        >
                                            <Plus size={16} />
                                            Add Account Row
                                        </button>

                                        <div style={{ marginTop: '12px', fontSize: '11px', color: '#9b98b8' }}>
                                            Optional: Map this payment mode to default accounts per company.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Alerts */}
                        {error && (
                            <div className="mode-alert mode-alert-error" style={{ marginTop: '20px' }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="mode-alert mode-alert-success" style={{ marginTop: '20px' }}>
                                <CheckCircle size={16} />
                                {success}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="mode-footer">
                        <button
                            type="button"
                            className="mode-btn mode-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="mode-btn mode-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="mode-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CreditCard size={16} />
                                    {isEditing ? "Update Mode" : "Create Mode"}
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}