/**
 * CostCenterForm – Placeholder component.
 * Cost center creation is handled via page navigation (/cost-centers/new),
 * but this file is imported by ItemModal. Kept as a stub to prevent build errors.
 */
export default function CostCenterForm({ isOpen, onClose, onSuccess }) {
  if (!isOpen) return null;

  return (
    <div style={{
      padding: 32,
      textAlign: "center",
      fontFamily: "'Inter', sans-serif",
      color: "#64748b",
      fontSize: 14,
    }}>
      <p>Cost Center creation is not available in this context.</p>
      <button
        onClick={onClose}
        style={{
          marginTop: 16,
          padding: "8px 24px",
          border: "1.5px solid #e2e8f0",
          borderRadius: 8,
          background: "#fff",
          cursor: "pointer",
          fontWeight: 600,
          color: "#475569",
        }}
      >
        Close
      </button>
    </div>
  );
}
