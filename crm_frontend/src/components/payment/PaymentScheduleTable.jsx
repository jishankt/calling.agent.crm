import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PaymentScheduleTable({
  payment_schedule,
  setPaymentSchedule,
  paymentTermsList,
  isReadOnly = false
}) {
  const navigate = useNavigate();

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
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setPaymentSchedule(newSchedule);
  };

  return (
    <>
      <p style={{ fontSize: 12.5, color: "#64748b", fontWeight: 500, marginBottom: 8 }}>Payment Schedule</p>
      <div className="so-table-wrap">
        <table className="so-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}><input type="checkbox" disabled={isReadOnly} /></th>
              <th style={{ width: 44 }}>No.</th>
              <th>Payment Term</th>
              <th>Description</th>
              <th>Due Date <span style={{ color: "#ef4444" }}>*</span></th>
              <th style={{ textAlign: "right" }}>Invoice Portion</th>
              <th style={{ textAlign: "right" }}>Payment Amount <span style={{ color: "#ef4444" }}>*</span></th>
              <th style={{ width: 36 }}>✕</th>
            </tr>
          </thead>
          <tbody>
            {!payment_schedule || payment_schedule.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 0", gap: 10 }}>
                    <svg width="38" height="38" viewBox="0 0 38 38" fill="none" style={{ opacity: 0.25 }}>
                      <rect x="6" y="4" width="26" height="30" rx="3" stroke="#64748b" strokeWidth="2" />
                      <line x1="11" y1="12" x2="27" y2="12" stroke="#64748b" strokeWidth="1.5" />
                      <line x1="11" y1="17" x2="27" y2="17" stroke="#64748b" strokeWidth="1.5" />
                      <line x1="11" y1="22" x2="20" y2="22" stroke="#64748b" strokeWidth="1.5" />
                    </svg>
                    <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>No Data</span>
                  </div>
                </td>
              </tr>
            ) : payment_schedule.map((row, idx) => (
              <tr key={row.id || idx}>
                <td><input type="checkbox" disabled={isReadOnly} /></td>
                <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>

                <td>
                  <select
                    className="so-ti"
                    value={row.payment_term || ''}
                    onChange={e => handlePaymentRowChange(idx, "payment_term", e.target.value)}
                    disabled={isReadOnly}
                  >
                    <option value="" disabled>Select Term</option>
                    {paymentTermsList && paymentTermsList.map((term, tIdx) => (
                      <option key={term.id || tIdx} value={term.term_name || term.name || term.id}>
                        {term.term_name || term.name || "No Name"}
                      </option>
                    ))}
                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Payment Term</option>
                  </select>
                </td>

                <td><input className="so-ti" value={row.description || ''} onChange={e => handlePaymentRowChange(idx, "description", e.target.value)} placeholder="Description" disabled={isReadOnly} /></td>
                <td><input type="date" className="so-ti" value={row.due_date || ''} onChange={e => handlePaymentRowChange(idx, "due_date", e.target.value)} min={new Date().toISOString().split('T')[0]} disabled={isReadOnly} /></td>
                <td><input type="number" className="so-ti num" value={row.invoice_portion !== undefined ? row.invoice_portion : ''} onChange={e => handlePaymentRowChange(idx, "invoice_portion", parseFloat(e.target.value) || 0)} placeholder="%" step="any" disabled={isReadOnly} /></td>
                <td><input type="number" className="so-ti num" value={row.payment_amount !== undefined ? row.payment_amount : ''} onChange={e => handlePaymentRowChange(idx, "payment_amount", parseFloat(e.target.value) || 0)} step="any" disabled={isReadOnly} /></td>
                <td>{!isReadOnly && <button type="button" className="del-btn" onClick={() => handleRemovePaymentRow(idx)}>✕</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 12 }}>
        {!isReadOnly && <button type="button" className="so-btn-ghost" onClick={handleAddPaymentRow}>Add Row</button>}
      </div>
    </>
  );
}

