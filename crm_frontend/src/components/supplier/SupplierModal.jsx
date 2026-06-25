import React, { useState } from "react";
import { API_BASE_URL } from "../../config";

/**
 * SupplierModal – Quick-create supplier modal used inside ItemModal
 * and other parent forms that need to create a supplier inline.
 *
 * Props:
 *  - isOpen       : boolean – whether the modal is visible
 *  - onClose      : () => void – close callback
 *  - onSuccess    : (newSupplier) => void – called after successful creation
 *  - fullScreen   : boolean – when true, rendered inside a parent overlay
 *  - navigate     : react-router navigate (optional, unused here)
 *  - location     : react-router location (optional, unused here)
 */
export default function SupplierModal({ isOpen, onClose, onSuccess, fullScreen }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    supplier_name: "",
    legal_name: "",
    supplier_type: "Company",
    supplier_group: "All Supplier Groups",
    primary_contact: "",
    mobile_number: "",
    email: "",
    trn_vat_number: "",
    currency: "INR",
    pref_communication: "Email",
    naming_series: "SUP-.YYYY.-.#####",
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/suppliers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          credit_days: 0,
          credit_limit: 0,
          lead_time_days: 0,
          moq: 0,
          addresses: [],
          documents: [],
          accounts: [],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (onSuccess) onSuccess(data);
      } else {
        const data = await response.json();
        let msg = "Failed to create supplier.";
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            msg = data.detail
              .map((err) => `${err.loc?.[err.loc.length - 1]}: ${err.msg}`)
              .join(" | ");
          } else if (typeof data.detail === "string") {
            msg = data.detail;
          } else {
            msg = JSON.stringify(data.detail);
          }
        }
        setError(msg);
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const containerStyle = fullScreen
    ? { width: "100%", height: "100%", display: "flex", flexDirection: "column", fontFamily: "'Inter', sans-serif" }
    : { width: "100%", maxWidth: 640, margin: "0 auto", fontFamily: "'Inter', sans-serif" };

  return (
    <div style={containerStyle}>
      <div style={{ padding: "24px 28px", overflowY: "auto", flex: 1 }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 600, color: "#0f172a" }}>
          Quick Create — Supplier
        </h3>

        {error && (
          <div
            style={{
              background: "#fef2f2",
              color: "#991b1b",
              padding: "12px 16px",
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 13,
              borderLeft: "4px solid #ef4444",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 20px" }}>
            {/* Supplier Name */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Supplier Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="supplier_name"
                value={form.supplier_name}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Enter supplier name"
              />
            </div>

            {/* Legal Name */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Legal Name <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="legal_name"
                value={form.legal_name}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Registered legal name"
              />
            </div>

            {/* Supplier Type */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>Supplier Type</label>
              <select name="supplier_type" value={form.supplier_type} onChange={handleChange} style={inputStyle}>
                <option value="Company">Company</option>
                <option value="Individual">Individual</option>
              </select>
            </div>

            {/* Supplier Group */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Supplier Group <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="supplier_group"
                value={form.supplier_group}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="e.g. All Supplier Groups"
              />
            </div>

            {/* Primary Contact */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Primary Contact <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="primary_contact"
                value={form.primary_contact}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="Contact person name"
              />
            </div>

            {/* Mobile */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Mobile Number <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="mobile_number"
                value={form.mobile_number}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="+919876543210"
              />
            </div>

            {/* Email */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                Email <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                style={inputStyle}
                placeholder="supplier@example.com"
              />
            </div>

            {/* TRN / VAT */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: "#334155" }}>
                TRN / VAT No {form.supplier_type === "Company" && <span style={{ color: "#ef4444" }}>*</span>}
              </label>
              <input
                name="trn_vat_number"
                value={form.trn_vat_number}
                onChange={handleChange}
                required={form.supplier_type === "Company"}
                style={inputStyle}
                placeholder="Tax registration number"
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 28 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: 42,
                padding: "0 24px",
                borderRadius: 8,
                border: "1.5px solid #e2e8f0",
                background: "#fff",
                color: "#475569",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                height: 42,
                padding: "0 28px",
                borderRadius: 8,
                border: "none",
                background: "#099268",
                color: "#fff",
                fontWeight: 600,
                fontSize: 14,
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.7 : 1,
                boxShadow: "0 4px 12px rgba(9, 146, 104, 0.2)",
              }}
            >
              {saving ? "Creating..." : "Create Supplier"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  height: 42,
  padding: "0 14px",
  border: "1.5px solid #e2e8f0",
  borderRadius: 8,
  fontSize: 14,
  color: "#1e293b",
  background: "#fff",
  outline: "none",
  width: "100%",
  fontFamily: "'Inter', sans-serif",
};
