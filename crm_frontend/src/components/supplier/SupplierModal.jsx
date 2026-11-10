import React, { useState } from "react";
import { API_BASE_URL } from "../../config";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import CustomFormField from "../common/CustomFormField";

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
  const supplierCustom = useDocTypeCustomization("Supplier");
  const { validateForm } = supplierCustom;

  const [form, setForm] = useState({
    supplier_name: "",
    legal_name: "",
    supplier_type: "Company",
    supplier_group: "All Supplier Groups",
    primary_contact: "",
    mobile_number: "",
    email: "",
    trn_vat_number: "",
    currency: "",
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

    if (typeof validateForm === "function") {
      const formValidation = validateForm(form);
      if (!formValidation.valid) {
        setError(formValidation.error);
        return;
      }
    }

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
            <CustomFormField fieldname="supplier_name" customization={supplierCustom} label="Supplier Name" required={true} labelClassName="supplier-label">
              <input
                name="supplier_name"
                value={form.supplier_name}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Enter supplier name"
              />
            </CustomFormField>

            {/* Legal Name */}
            <CustomFormField fieldname="legal_name" customization={supplierCustom} label="Legal Name" required={true} labelClassName="supplier-label">
              <input
                name="legal_name"
                value={form.legal_name}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Registered legal name"
              />
            </CustomFormField>

            {/* Supplier Type */}
            <CustomFormField fieldname="supplier_type" customization={supplierCustom} label="Supplier Type" labelClassName="supplier-label">
              <select name="supplier_type" value={form.supplier_type} onChange={handleChange} style={inputStyle}>
                <option value="Company">Company</option>
                <option value="Individual">Individual</option>
              </select>
            </CustomFormField>

            {/* Supplier Group */}
            <CustomFormField fieldname="supplier_group" customization={supplierCustom} label="Supplier Group" required={true} labelClassName="supplier-label">
              <input
                name="supplier_group"
                value={form.supplier_group}
                onChange={handleChange}
                style={inputStyle}
                placeholder="e.g. All Supplier Groups"
              />
            </CustomFormField>

            {/* Primary Contact */}
            <CustomFormField fieldname="primary_contact" customization={supplierCustom} label="Primary Contact" required={true} labelClassName="supplier-label">
              <input
                name="primary_contact"
                value={form.primary_contact}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Contact person name"
              />
            </CustomFormField>

            {/* Mobile */}
            <CustomFormField fieldname="mobile_number" customization={supplierCustom} label="Mobile Number" required={true} labelClassName="supplier-label">
              <input
                name="mobile_number"
                value={form.mobile_number}
                onChange={handleChange}
                style={inputStyle}
                placeholder="+919876543210"
              />
            </CustomFormField>

            {/* Email */}
            <CustomFormField fieldname="email" customization={supplierCustom} label="Email" required={true} labelClassName="supplier-label">
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                style={inputStyle}
                placeholder="supplier@example.com"
              />
            </CustomFormField>

            {/* TRN / VAT */}
            <CustomFormField fieldname="trn_vat_number" customization={supplierCustom} label="TRN / VAT No" required={form.supplier_type === "Company"} labelClassName="supplier-label">
              <input
                name="trn_vat_number"
                value={form.trn_vat_number}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Tax registration number"
              />
            </CustomFormField>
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

