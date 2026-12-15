import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import { calculateDueDate } from '../../utils/paymentTermsHelper';

export default function PaymentScheduleTable({
  payment_schedule,
  setPaymentSchedule,
  paymentTermsList,
  isReadOnly = false,
  isHidden = false,
  baseDate = ""
}) {
  const navigate = useNavigate();
  const { getFieldProperty } = useDocTypeCustomization("Payment Schedule");

  if (isHidden) {
    return null;
  }

  // Calculate due date based on payment term credit days or term name
  const calculateDueDateForTerm = (termValue) => {
    return calculateDueDate(baseDate, termValue, null, paymentTermsList);
  };

  const handleAddPaymentRow = () => {
    setPaymentSchedule([
      ...payment_schedule,
      { id: Date.now() + Math.random(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }
    ]);
  };

  const handleRemovePaymentRow = (index) => {
    const newSchedule = [...payment_schedule];
    newSchedule.splice(index, 1);
    setPaymentSchedule(newSchedule);
  };

  const handlePaymentRowChange = (index, field, value) => {
    if (field === "payment_term" && value === "CREATE_NEW") {
      navigate("/create-payment-terms");
      return;
    }
    const newSchedule = [...payment_schedule];
    const updatedRow = { ...newSchedule[index], [field]: value };

    // Auto-calculate Due Date and Description if payment_term is selected or changed
    if (field === "payment_term" && value) {
      const matchedTerm = Array.isArray(paymentTermsList)
        ? paymentTermsList.find(t => t.term_name === value || t.name === value || (t.id && String(t.id) === String(value)))
        : null;
      if (matchedTerm?.description) {
        updatedRow.description = matchedTerm.description;
      }
      const calculatedDate = calculateDueDateForTerm(value);
      if (calculatedDate) {
        updatedRow.due_date = calculatedDate;
      }
    }

    newSchedule[index] = updatedRow;
    setPaymentSchedule(newSchedule);
  };

  return (
    <>
      <style>{`
        .pst-table-wrap {
          border: 1px solid var(--clp-border, #e2e8f0);
          border-radius: 6px;
          overflow-x: auto;
          background: var(--clp-card-bg, #ffffff);
        }
        [data-theme="dark"] .pst-table-wrap,
        html[data-theme="dark"] .pst-table-wrap {
          border-color: var(--clp-border, #293646) !important;
          background: var(--clp-card-bg, #151D27) !important;
        }
        .pst-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .pst-table thead th {
          background: var(--clp-card-subtle, #f8fafc);
          color: var(--clp-text-secondary, #64748b);
          font-weight: 600;
          font-size: 11.5px;
          padding: 6px 10px;
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          border-right: 1px solid var(--clp-border-subtle, #f1f5f9);
          white-space: nowrap;
          height: 30px;
          text-align: left;
        }
        .pst-table thead th:last-child {
          border-right: none;
        }
        [data-theme="dark"] .pst-table thead th,
        html[data-theme="dark"] .pst-table thead th {
          background: var(--clp-input-bg, #0D151F) !important;
          color: var(--clp-text-secondary, #94A3B8) !important;
          border-bottom-color: var(--clp-border, #263445) !important;
          border-right-color: var(--clp-border-subtle, #1E293B) !important;
        }
        .pst-table tbody td {
          padding: 4px 8px;
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          border-right: 1px solid var(--clp-border-subtle, #f1f5f9);
          height: 32px;
          color: var(--clp-text-primary, #0f172a);
          vertical-align: middle;
        }
        .pst-table tbody td:last-child {
          border-right: none;
        }
        [data-theme="dark"] .pst-table tbody td,
        html[data-theme="dark"] .pst-table tbody td {
          border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
          border-right-color: var(--clp-border-subtle, #1E293B) !important;
          color: var(--clp-text-primary, #F1F5F9) !important;
        }
        .pst-input {
          height: 28px;
          padding: 0 8px;
          border: 1px solid var(--clp-input-border, #cbd5e1);
          border-radius: 4px;
          background: var(--clp-input-bg, #ffffff);
          color: var(--clp-text-primary, #0f172a);
          font-size: 11.5px;
          width: 100%;
          outline: none;
          box-sizing: border-box;
        }
        .pst-input[type="date"] {
          cursor: pointer;
        }
        .pst-input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
          opacity: 0.85;
          padding: 2px;
        }
        [data-theme="dark"] .pst-input,
        html[data-theme="dark"] .pst-input {
          background: var(--clp-input-bg, #0D151F) !important;
          border-color: var(--clp-input-border, #2A3B4E) !important;
          color: var(--clp-text-primary, #F1F5F9) !important;
        }
        .pst-input:focus {
          border-color: var(--clp-primary, #2563EB);
        }
        .pst-btn-add {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 28px;
          padding: 0 12px;
          font-size: 11.5px;
          font-weight: 600;
          border-radius: 6px;
          border: 1px dashed var(--clp-border, #cbd5e1);
          background: transparent;
          color: var(--clp-text-secondary, #475569);
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .pst-btn-add:hover {
          border-color: var(--clp-primary, #2563EB);
          color: var(--clp-primary, #2563EB);
          background: var(--clp-primary-tint, rgba(37, 99, 235, 0.08));
        }
        [data-theme="dark"] .pst-btn-add,
        html[data-theme="dark"] .pst-btn-add {
          border-color: #334155 !important;
          color: #94A3B8 !important;
        }
        [data-theme="dark"] .pst-btn-add:hover,
        html[data-theme="dark"] .pst-btn-add:hover {
          border-color: #00A878 !important;
          color: #34D399 !important;
          background: rgba(0, 168, 120, 0.12) !important;
        }
      `}</style>

      <p style={{ fontSize: 12, color: "var(--clp-text-secondary, #64748b)", fontWeight: 600, marginBottom: 6 }}>Payment Schedule</p>
      <div className="pst-table-wrap">
        <table className="pst-table">
          <thead>
            <tr>
              <th style={{ width: 34, textAlign: 'center' }}><input type="checkbox" disabled={isReadOnly} style={{ width: 13, height: 13 }} /></th>
              <th style={{ width: 38, textAlign: 'center' }}>No.</th>
              {!getFieldProperty('payment_term').hidden && (
                <th>
                  {getFieldProperty('payment_term', { label: 'Payment Term' }).label}
                  {getFieldProperty('payment_term', { required: true }).required && <span style={{ color: "#ef4444" }}> *</span>}
                </th>
              )}
              {!getFieldProperty('description').hidden && (
                <th>
                  {getFieldProperty('description', { label: 'Description' }).label}
                  {getFieldProperty('description').required && <span style={{ color: "#ef4444" }}> *</span>}
                </th>
              )}
              {!getFieldProperty('due_date').hidden && (
                <th>
                  {getFieldProperty('due_date', { label: 'Due Date' }).label}
                  {getFieldProperty('due_date', { required: true }).required && <span style={{ color: "#ef4444" }}> *</span>}
                </th>
              )}
              {!getFieldProperty('invoice_portion').hidden && (
                <th style={{ textAlign: "right" }}>
                  {getFieldProperty('invoice_portion', { label: 'Invoice Portion' }).label}
                  {getFieldProperty('invoice_portion').required && <span style={{ color: "#ef4444" }}> *</span>}
                </th>
              )}
              {!getFieldProperty('payment_amount').hidden && (
                <th style={{ textAlign: "right" }}>
                  {getFieldProperty('payment_amount', { label: 'Payment Amount' }).label}
                  {getFieldProperty('payment_amount', { required: true }).required && <span style={{ color: "#ef4444" }}> *</span>}
                </th>
              )}
              <th style={{ width: 32, textAlign: 'center' }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {!payment_schedule || payment_schedule.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '14px 0', borderBottom: 'none' }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <svg width="18" height="18" viewBox="0 0 38 38" fill="none" style={{ opacity: 0.35 }}>
                      <rect x="6" y="4" width="26" height="30" rx="3" stroke="currentColor" strokeWidth="2" />
                      <line x1="11" y1="12" x2="27" y2="12" stroke="currentColor" strokeWidth="1.5" />
                      <line x1="11" y1="17" x2="27" y2="17" stroke="currentColor" strokeWidth="1.5" />
                      <line x1="11" y1="22" x2="20" y2="22" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span style={{ fontSize: 12, color: "var(--clp-text-muted, #94a3b8)", fontWeight: 500 }}>No Data</span>
                  </div>
                </td>
              </tr>
            ) : payment_schedule.map((row, idx) => (
              <tr key={row.id || idx}>
                <td style={{ textAlign: 'center' }}><input type="checkbox" disabled={isReadOnly} style={{ width: 13, height: 13 }} /></td>
                <td style={{ color: "var(--clp-text-muted, #94a3b8)", fontSize: 11.5, textAlign: 'center' }}>{idx + 1}</td>

                {!getFieldProperty('payment_term').hidden && (
                  <td>
                    <select
                      className="pst-input"
                      value={row.payment_term || ''}
                      onChange={e => handlePaymentRowChange(idx, "payment_term", e.target.value)}
                      disabled={isReadOnly || getFieldProperty('payment_term').read_only}
                    >
                      <option value="" disabled>Select Term</option>
                      {paymentTermsList && paymentTermsList.map((term, tIdx) => (
                        <option key={term.id || tIdx} value={term.term_name || term.name || term.id}>
                          {term.term_name || term.name || "No Name"}
                        </option>
                      ))}
                      <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#00A878" }}>+ Create a new Payment Term</option>
                    </select>
                  </td>
                )}

                {!getFieldProperty('description').hidden && (
                  <td>
                    <input
                      className="pst-input"
                      value={row.description || ''}
                      onChange={e => handlePaymentRowChange(idx, "description", e.target.value)}
                      placeholder="Description"
                      disabled={isReadOnly || getFieldProperty('description').read_only}
                    />
                  </td>
                )}

                {!getFieldProperty('due_date').hidden && (
                  <td>
                    <input
                      type="date"
                      className="pst-input"
                      value={row.due_date || ''}
                      onChange={e => handlePaymentRowChange(idx, "due_date", e.target.value)}
                      onClick={(e) => e.target.showPicker && e.target.showPicker()}
                      min={new Date().toISOString().split('T')[0]}
                      disabled={isReadOnly || getFieldProperty('due_date').read_only}
                    />
                  </td>
                )}

                {!getFieldProperty('invoice_portion').hidden && (
                  <td>
                    <input
                      type="number"
                      className="pst-input"
                      style={{ textAlign: 'right' }}
                      value={row.invoice_portion !== undefined ? row.invoice_portion : ''}
                      onFocus={(e) => {
                        if (row.invoice_portion !== '' && Number(row.invoice_portion) === 0) {
                          handlePaymentRowChange(idx, "invoice_portion", "");
                        } else {
                          e.target.select();
                        }
                      }}
                      onBlur={() => {
                        if (row.invoice_portion === '' || row.invoice_portion === null || row.invoice_portion === undefined) {
                          handlePaymentRowChange(idx, "invoice_portion", 0);
                        }
                      }}
                      onChange={e => handlePaymentRowChange(idx, "invoice_portion", e.target.value === "" ? "" : parseFloat(e.target.value.replace(/^(-?)0+(?=\d)/, '$1')) || 0)}
                      placeholder="%"
                      step="any"
                      disabled={isReadOnly || getFieldProperty('invoice_portion').read_only}
                    />
                  </td>
                )}

                {!getFieldProperty('payment_amount').hidden && (
                  <td>
                    <input
                      type="number"
                      className="pst-input"
                      style={{ textAlign: 'right' }}
                      value={row.payment_amount !== undefined ? row.payment_amount : ''}
                      onFocus={(e) => {
                        if (row.payment_amount !== '' && Number(row.payment_amount) === 0) {
                          handlePaymentRowChange(idx, "payment_amount", "");
                        } else {
                          e.target.select();
                        }
                      }}
                      onBlur={() => {
                        if (row.payment_amount === '' || row.payment_amount === null || row.payment_amount === undefined) {
                          handlePaymentRowChange(idx, "payment_amount", 0);
                        }
                      }}
                      onChange={e => handlePaymentRowChange(idx, "payment_amount", e.target.value === "" ? "" : parseFloat(e.target.value.replace(/^(-?)0+(?=\d)/, '$1')) || 0)}
                      step="any"
                      disabled={isReadOnly || getFieldProperty('payment_amount').read_only}
                    />
                  </td>
                )}

                <td style={{ textAlign: 'center' }}>{!isReadOnly && <button type="button" className="del-btn" style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 12, padding: '2px 4px' }} onClick={() => handleRemovePaymentRow(idx)}>✕</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 8 }}>
        {!isReadOnly && <button type="button" className="pst-btn-add" onClick={handleAddPaymentRow}>+ Add Row</button>}
      </div>
    </>
  );
}
