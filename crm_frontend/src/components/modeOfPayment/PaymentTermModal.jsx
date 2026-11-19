import { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Percent,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
  term_name: "",
  due_date_based_on: "Day(s) after invoice date",
  credit_days: 0,
  discount_type: "Percentage",
  discount: 0,
  description: "",
  is_active: true
};

export default function PaymentTermModal({ isOpen, onClose, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      if (initialData && isEditing) {
        setFormData({
          term_name: initialData.term_name || "",
          due_date_based_on: initialData.due_date_based_on || "Day(s) after invoice date",
          credit_days: initialData.credit_days || 0,
          discount_type: initialData.discount_type || "Percentage",
          discount: initialData.discount || 0,
          description: initialData.description || "",
          is_active: initialData.is_active !== undefined ? initialData.is_active : true
        });
      } else {
        setFormData(INITIAL_FORM);
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.term_name.trim()) {
      setError("Payment term name is required");
      setLoading(false);
      return;
    }

    if (formData.credit_days < 0) {
      setError("Credit days cannot be negative");
      setLoading(false);
      return;
    }

    if (formData.discount_type === "Percentage" && formData.discount > 100) {
      setError("Discount percentage cannot exceed 100%");
      setLoading(false);
      return;
    }

    try {
      const url = isEditing
        ? `${API_BASE_URL}/payment-terms/${initialData.id}`
        : `${API_BASE_URL}/payment-terms`;

      const method = isEditing ? "PUT" : "POST";

      const payload = {
        term_name: formData.term_name,
        due_date_based_on: formData.due_date_based_on,
        credit_days: parseInt(formData.credit_days),
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount),
        description: formData.description,
        is_active: formData.is_active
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
        const responseData = await response.json();
        setSuccess(isEditing ? "Payment term updated successfully!" : "Payment term created successfully!");
        setTimeout(() => {
          onClose(responseData.id);
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to save payment term");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const dueDateOptions = [
    { value: "Day(s) after invoice date", label: "Day(s) after invoice date", description: "Due date calculated from invoice date" },
    { value: "Day(s) after the end of the invoice month", label: "Day(s) after the end of the invoice month", description: "Due date calculated from month end" },
    { value: "Month(s) after the end of the invoice month", label: "Month(s) after the end of the invoice month", description: "Due date calculated in months from month end" }
  ];

  const discountTypeOptions = [
    { value: "Percentage", label: "Percentage (%)", icon: Percent },
    { value: "Amount", label: "Fixed Amount", icon: DollarSign }
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .payment-term-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 99999;
          backdrop-filter: blur(5px);
        }

        .payment-term-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: slide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .payment-term-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .payment-term-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .payment-term-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .payment-term-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .payment-term-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .payment-term-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .payment-term-close {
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

        .payment-term-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .payment-term-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .payment-term-body::-webkit-scrollbar {
          width: 6px;
        }
        .payment-term-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .payment-term-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .payment-term-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        .payment-term-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .payment-term-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .payment-term-card-number {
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

        .payment-term-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .payment-term-card-body {
          padding: 24px;
        }

        .payment-term-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .payment-term-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .payment-term-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .payment-term-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .payment-term-input,
        .payment-term-select,
        .payment-term-textarea {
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

        .payment-term-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .payment-term-input:focus,
        .payment-term-select:focus,
        .payment-term-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .payment-term-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        .payment-term-checkbox {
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

        .payment-term-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .payment-term-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .payment-term-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .discount-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .payment-term-alert {
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
        }

        .payment-term-alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .payment-term-alert-success {
          background: #e0f2e9;
          color: #0a6b50;
          border: 1px solid #b4dfcf;
        }

        .payment-term-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .payment-term-btn {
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

        .payment-term-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .payment-term-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .payment-term-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .payment-term-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .payment-term-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .payment-term-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        .helper-text {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        .discount-preview {
          background: #e0f2e9;
          border-radius: 10px;
          padding: 12px 16px;
          margin-top: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          color: #0a6b50;
        }

        @media (max-width: 1024px) {
          .payment-term-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .payment-term-header {
            padding: 0 20px;
          }
          .payment-term-body {
            padding: 20px;
          }
          .payment-term-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .payment-term-btn {
            width: 100%;
            justify-content: center;
          }
          .discount-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="payment-term-overlay" onClick={() => onClose()}>
        <div className="payment-term-modal" onClick={e => e.stopPropagation()}>
          <div className="payment-term-header">
            <div className="payment-term-header-left">
              <div className="payment-term-header-icon">
                <Calendar size={18} />
              </div>
              <h2 className="payment-term-title">
                {isEditing ? "Edit Payment Term" : "New Payment Term"}
                <span className="payment-term-subtitle">— {isEditing ? "Modify payment term" : "Configure payment schedule"}</span>
              </h2>
            </div>
            <button className="payment-term-close" onClick={() => onClose()}>—</button>
          </div>

          <div className="payment-term-body">
            <div className="payment-term-layout">
              {/* Left Column - Basic Information */}
              <div>
                <div className="payment-term-card">
                  <div className="payment-term-card-header">
                    <div className="payment-term-card-number">1</div>
                    <div className="payment-term-card-title">Basic Information</div>
                  </div>
                  <div className="payment-term-card-body">
                    <div className="payment-term-grid">
                      <div className="payment-term-group">
                        <label className="payment-term-label payment-term-label-required">Payment Term Name</label>
                        <input
                          type="text"
                          className="payment-term-input"
                          value={formData.term_name}
                          onChange={e => handleChange("term_name", e.target.value)}
                          placeholder="e.g., Net 30, Cash on Delivery"
                        />
                      </div>

                      <div className="payment-term-group">
                        <label className="payment-term-label">Description</label>
                        <textarea
                          className="payment-term-textarea"
                          rows="3"
                          value={formData.description}
                          onChange={e => handleChange("description", e.target.value)}
                          placeholder="Brief description of this payment term..."
                        />
                      </div>

                      <div className="payment-term-group">
                        <label className="payment-term-checkbox">
                          <input
                            type="checkbox"
                            checked={formData.is_active}
                            onChange={e => handleChange("is_active", e.target.checked)}
                          />
                          <span>Active</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Payment Rules */}
              <div>
                <div className="payment-term-card">
                  <div className="payment-term-card-header">
                    <div className="payment-term-card-number">2</div>
                    <div className="payment-term-card-title">Due Date Rules</div>
                  </div>
                  <div className="payment-term-card-body">
                    <div className="payment-term-grid">
                      <div className="payment-term-group">
                        <label className="payment-term-label">Due Date Based On</label>
                        <select
                          className="payment-term-select"
                          value={formData.due_date_based_on}
                          onChange={e => handleChange("due_date_based_on", e.target.value)}
                        >
                          {dueDateOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        <div className="helper-text">
                          {dueDateOptions.find(o => o.value === formData.due_date_based_on)?.description}
                        </div>
                      </div>

                      <div className="payment-term-group">
                        <label className="payment-term-label">Credit Days</label>
                        <input
                          type="number"
                          className="payment-term-input"
                          value={formData.credit_days}
                          onChange={e => handleChange("credit_days", e.target.value)}
                          min="0"
                          step="1"
                        />
                        <div className="helper-text">Number of days for credit period (0 = immediate payment)</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Discount Card - Frappe Style */}
                <div className="payment-term-card">
                  <div className="payment-term-card-header">
                    <div className="payment-term-card-number">3</div>
                    <div className="payment-term-card-title">Early Payment Discount</div>
                  </div>
                  <div className="payment-term-card-body">
                    <div className="discount-row">
                      <div className="payment-term-group">
                        <label className="payment-term-label">Discount Type</label>
                        <select
                          className="payment-term-select"
                          value={formData.discount_type}
                          onChange={e => handleChange("discount_type", e.target.value)}
                        >
                          {discountTypeOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="payment-term-group">
                        <label className="payment-term-label">
                          Discount {formData.discount_type === "Percentage" ? "(%)" : "Amount"}
                        </label>
                        <input
                          type="number"
                          className="payment-term-input"
                          value={formData.discount}
                          onChange={e => handleChange("discount", e.target.value)}
                          min="0"
                          step={formData.discount_type === "Percentage" ? "0.5" : "1"}
                        />
                      </div>
                    </div>

                    {formData.discount > 0 && (
                      <div className="discount-preview">
                        <Tag size={16} />
                        <span>
                          Customers get {formData.discount}
                          {formData.discount_type === "Percentage" ? "%" : " fixed amount"} discount 
                          for early payment
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="payment-term-alert payment-term-alert-error" style={{ marginTop: '20px' }}>
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            {success && (
              <div className="payment-term-alert payment-term-alert-success" style={{ marginTop: '20px' }}>
                <CheckCircle size={16} />
                {success}
              </div>
            )}
          </div>

          <div className="payment-term-footer">
            <button 
              type="button" 
              className="payment-term-btn payment-term-btn-secondary" 
              onClick={() => onClose()}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="payment-term-btn payment-term-btn-primary" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="payment-term-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Calendar size={16} />
                  {isEditing ? "Update Term" : "Create Term"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}



