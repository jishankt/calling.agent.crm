import { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle,
  Percent,
  Clock,
  Tag,
  CreditCard
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_ROW = {
  payment_term_id: "",
  invoice_portion: 0,
  term_name: "",
  due_date_based_on: "",
  credit_days: 0,
  discount_info: ""
};

export default function PaymentTermsTemplateModal({ isOpen, onClose, initialData, isEditing }) {
  const [formData, setFormData] = useState({
    template_name: "",
    allocate_payment_based_on_terms: false,
    description: "",
    is_active: true,
    rows: [{ ...INITIAL_ROW }]
  });
  const [paymentTerms, setPaymentTerms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [totalPortion, setTotalPortion] = useState(0);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      fetchPaymentTerms();
      if (initialData && isEditing) {
        setFormData({
          template_name: initialData.template_name || "",
          allocate_payment_based_on_terms: initialData.allocate_payment_based_on_terms || false,
          description: initialData.description || "",
          is_active: initialData.is_active !== undefined ? initialData.is_active : true,
          rows: initialData.rows?.map(row => ({
            payment_term_id: row.payment_term_id,
            invoice_portion: row.invoice_portion,
            term_name: row.payment_term?.term_name || "",
            due_date_based_on: row.payment_term?.due_date_based_on || "",
            credit_days: row.payment_term?.credit_days || 0,
            discount_info: row.payment_term?.discount_value 
              ? `${row.payment_term.discount_value}${row.payment_term.discount_type === "Percentage" ? "%" : " fixed"} discount`
              : ""
          })) || [{ ...INITIAL_ROW }]
        });
        calculateTotal(initialData.rows);
      } else {
        setFormData({
          template_name: "",
          allocate_payment_based_on_terms: false,
          description: "",
          is_active: true,
          rows: [{ ...INITIAL_ROW }]
        });
        setTotalPortion(0);
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const fetchPaymentTerms = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/payment-terms?is_active=true`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPaymentTerms(data);
      }
    } catch (e) {
      console.error("Error fetching payment terms", e);
    }
  };

  const calculateTotal = (rows) => {
    const total = rows.reduce((sum, row) => sum + (parseFloat(row.invoice_portion) || 0), 0);
    setTotalPortion(total);
    return total;
  };

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...formData.rows];
    
    if (field === 'payment_term_id') {
      const selectedTerm = paymentTerms.find(term => term.id === parseInt(value));
      if (selectedTerm) {
        updatedRows[index] = {
          payment_term_id: selectedTerm.id,
          invoice_portion: updatedRows[index].invoice_portion || 0,
          term_name: selectedTerm.term_name,
          due_date_based_on: selectedTerm.due_date_based_on,
          credit_days: selectedTerm.credit_days,
          discount_info: selectedTerm.discount_value 
            ? `${selectedTerm.discount_value}${selectedTerm.discount_type === "Percentage" ? "%" : " fixed"} discount`
            : ""
        };
      }
    } else if (field === 'invoice_portion') {
      updatedRows[index].invoice_portion = parseFloat(value) || 0;
    }
    
    setFormData(prev => ({ ...prev, rows: updatedRows }));
    calculateTotal(updatedRows);
  };

  const addRow = () => {
    setFormData(prev => ({
      ...prev,
      rows: [...prev.rows, { ...INITIAL_ROW }]
    }));
  };

  const removeRow = (index) => {
    if (formData.rows.length === 1) {
      setError("At least one payment term is required");
      return;
    }
    const updatedRows = formData.rows.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, rows: updatedRows }));
    calculateTotal(updatedRows);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.template_name.trim()) {
      setError("Template name is required");
      setLoading(false);
      return;
    }

    if (totalPortion !== 100) {
      setError(`Invoice portions must total 100%. Current total: ${totalPortion}%`);
      setLoading(false);
      return;
    }

    for (let i = 0; i < formData.rows.length; i++) {
      if (!formData.rows[i].payment_term_id) {
        setError(`Row ${i + 1}: Please select a payment term`);
        setLoading(false);
        return;
      }
      if (!formData.rows[i].invoice_portion || formData.rows[i].invoice_portion <= 0) {
        setError(`Row ${i + 1}: Invoice portion must be greater than 0`);
        setLoading(false);
        return;
      }
    }

    const payload = {
      template_name: formData.template_name,
      allocate_payment_based_on_terms: formData.allocate_payment_based_on_terms,
      description: formData.description,
      is_active: formData.is_active,
      rows: formData.rows.map(row => ({
        payment_term_id: parseInt(row.payment_term_id),
        invoice_portion: parseFloat(row.invoice_portion)
      }))
    };

    try {
      const url = isEditing
        ? `${API_BASE_URL}/payment-terms-templates/${initialData.id}`
        : `${API_BASE_URL}/payment-terms-templates`;
      
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setSuccess(isEditing ? "Template updated successfully!" : "Template created successfully!");
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to save template");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const getDueDateLabel = (type) => {
    switch (type) {
      case "Day(s) after invoice date": return "Days from invoice";
      case "Day(s) after the end of the invoice month": return "Days after month end";
      case "Month(s) after the end of the invoice month": return "Months after month end";
      default: return type;
    }
  };

  if (!isOpen) return null;

  const totalColor = totalPortion > 100 ? "#ef4444" : totalPortion === 100 ? "#10b981" : "#f59e0b";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .template-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .template-modal {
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

        .template-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .template-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .template-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .template-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .template-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .template-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .template-close {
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

        .template-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .template-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .template-body::-webkit-scrollbar {
          width: 6px;
        }
        .template-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .template-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Full width - no max-width constraint */
        .template-content {
          width: 100%;
        }

        .template-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .template-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .template-card-number {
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

        .template-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .template-card-body {
          padding: 24px;
        }

        .template-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .template-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .template-group-full {
          grid-column: span 2;
        }

        .template-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .template-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .template-input,
        .template-select,
        .template-textarea {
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

        .template-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .template-input:focus,
        .template-select:focus,
        .template-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .template-checkbox {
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

        .template-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .template-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .template-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .helper-text {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        hr {
          margin: 20px 0;
          border: none;
          border-top: 1px solid #f0eef8;
        }

        /* Table Styles - Full width */
        .table-container {
          overflow-x: auto;
          width: 100%;
        }

        .terms-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .terms-table th {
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

        .terms-table td {
          padding: 8px;
          border-bottom: 1px solid #f0eef8;
          vertical-align: middle;
        }

        .term-select {
          width: 100%;
          min-width: 150px;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          outline: none;
        }

        .term-select:focus {
          border-color: #0e8a66;
        }

        .portion-input {
          width: 100px;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          text-align: right;
        }

        .portion-input:focus {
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

        .total-bar {
          margin-top: 16px;
          padding: 12px 16px;
          background: #faf9fd;
          border-radius: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .total-label {
          font-size: 13px;
          font-weight: 600;
          color: #6b6884;
        }

        .total-value {
          font-size: 18px;
          font-weight: 700;
        }

        .total-warning {
          font-size: 11px;
          margin-top: 8px;
          padding: 8px 12px;
          border-radius: 8px;
        }

        .alert-message {
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
        }

        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .alert-success {
          background: #e0f2e9;
          color: #0a6b50;
          border: 1px solid #b4dfcf;
        }

        .template-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .template-btn {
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

        .template-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .template-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .template-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .template-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .template-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .template-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .template-header {
            padding: 0 20px;
          }
          .template-body {
            padding: 20px;
          }
          .template-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .template-btn {
            width: 100%;
            justify-content: center;
          }
          .template-grid {
            grid-template-columns: 1fr;
          }
          .template-group-full {
            grid-column: span 1;
          }
          .terms-table {
            font-size: 11px;
          }
          .portion-input {
            width: 70px;
          }
          .term-select {
            min-width: 120px;
          }
        }
      `}</style>

      <div className="template-overlay" onClick={onClose}>
        <div className="template-modal" onClick={e => e.stopPropagation()}>
          <div className="template-header">
            <div className="template-header-left">
              <div className="template-header-icon">
                <Calendar size={18} />
              </div>
              <h2 className="template-title">
                {isEditing ? "Edit Payment Template" : "New Payment Template"}
                <span className="template-subtitle">· {isEditing ? "Modify payment schedule" : "Create payment schedule"}</span>
              </h2>
            </div>
            <button className="template-close" onClick={onClose}>×</button>
          </div>

          <div className="template-body">
            <div className="template-content">
              {/* Card 1: Template Information */}
              <div className="template-card">
                <div className="template-card-header">
                  <div className="template-card-number">1</div>
                  <div className="template-card-title">Template Information</div>
                </div>
                <div className="template-card-body">
                  <div className="template-grid">
                    <div className="template-group template-group-full">
                      <label className="template-label template-label-required">Template Name</label>
                      <input
                        type="text"
                        className="template-input"
                        value={formData.template_name}
                        onChange={(e) => setFormData({ ...formData, template_name: e.target.value })}
                        placeholder="e.g., Net 30, 50-50 Payment Plan, 30-70 Split"
                      />
                      <div className="helper-text">Unique name for this payment schedule</div>
                    </div>

                    <div className="template-group template-group-full">
                      <label className="template-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.allocate_payment_based_on_terms}
                          onChange={(e) => setFormData({ ...formData, allocate_payment_based_on_terms: e.target.checked })}
                        />
                        <span>Allocate Payment Based On Payment Terms</span>
                      </label>
                      <div className="helper-text">When enabled, payments are automatically split according to payment term percentages</div>
                    </div>

                    <div className="template-group template-group-full">
                      <label className="template-label">Description</label>
                      <textarea
                        className="template-textarea"
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Optional description of this payment template..."
                      />
                    </div>

                    <div className="template-group">
                      <label className="template-checkbox">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        />
                        <span>Active</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Payment Terms */}
              <div className="template-card">
                <div className="template-card-header">
                  <div className="template-card-number">2</div>
                  <div className="template-card-title">Payment Terms</div>
                </div>
                <div className="template-card-body">
                  <div className="table-container">
                    <table className="terms-table">
                      <thead>
                        <tr>
                          <th style={{ width: '30px' }}>#</th>
                          <th>Payment Term</th>
                          <th>Description</th>
                          <th>Invoice Portion (%)</th>
                          <th>Due Date Based On</th>
                          <th>Credit Days</th>
                          <th style={{ width: '40px' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.rows.map((row, index) => (
                          <tr key={index}>
                            <td style={{ textAlign: 'center' }}>{index + 1}</td>
                            <td>
                              <select
                                className="term-select"
                                value={row.payment_term_id}
                                onChange={(e) => handleRowChange(index, 'payment_term_id', e.target.value)}
                              >
                                <option value="">Select Payment Term</option>
                                {paymentTerms.map(term => (
                                  <option key={term.id} value={term.id}>
                                    {term.term_name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#6b6884', minWidth: '120px' }}>
                                {row.discount_info || (row.term_name ? `Standard ${row.term_name}` : '—')}
                              </div>
                            </td>
                            <td>
                              <input
                                type="number"
                                className="portion-input"
                                value={row.invoice_portion || ''}
                                onChange={(e) => handleRowChange(index, 'invoice_portion', e.target.value)}
                                min="0"
                                max="100"
                                step="0.01"
                              />
                              <span style={{ marginLeft: '4px' }}>%</span>
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#1c1b2e', minWidth: '100px' }}>
                                {row.due_date_based_on ? getDueDateLabel(row.due_date_based_on) : '—'}
                              </div>
                            </td>
                            <td>
                              <div style={{ fontSize: '12px', color: '#1c1b2e' }}>
                                {row.credit_days > 0 ? `${row.credit_days} days` : '—'}
                              </div>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="remove-row-btn"
                                onClick={() => removeRow(index)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button type="button" className="add-row-btn" onClick={addRow}>
                    <Plus size={14} />
                    Add Payment Term
                  </button>

                  <div className="total-bar">
                    <span className="total-label">Total Portion:</span>
                    <span className="total-value" style={{ color: totalColor }}>
                      {totalPortion}%
                    </span>
                  </div>
                  
                  {totalPortion !== 100 && (
                    <div className="total-warning" style={{ 
                      background: totalPortion > 100 ? '#fee2e2' : '#fef3c7',
                      color: totalPortion > 100 ? '#991b1b' : '#92400e'
                    }}>
                      {totalPortion > 100 
                        ? `Total exceeds 100% by ${totalPortion - 100}%. Please reduce some portions.`
                        : `Total is ${totalPortion}%. Add ${100 - totalPortion}% more to reach 100%.`
                      }
                    </div>
                  )}
                  
                  {totalPortion === 100 && totalPortion > 0 && (
                    <div className="total-warning" style={{ 
                      background: '#e0f2e9',
                      color: '#0a6b50'
                    }}>
                      ✓ Perfect! Total portion equals 100%
                    </div>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="alert-message alert-error" style={{ marginTop: '20px' }}>
                <AlertCircle size={16} />
                {error}
              </div>
            )}
            {success && (
              <div className="alert-message alert-success" style={{ marginTop: '20px' }}>
                <CheckCircle size={16} />
                {success}
              </div>
            )}
          </div>

          <div className="template-footer">
            <button 
              type="button" 
              className="template-btn template-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="template-btn template-btn-primary" 
              onClick={handleSubmit} 
              disabled={loading || totalPortion !== 100}
            >
              {loading ? (
                <>
                  <div className="template-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Calendar size={16} />
                  {isEditing ? "Update Template" : "Create Template"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}