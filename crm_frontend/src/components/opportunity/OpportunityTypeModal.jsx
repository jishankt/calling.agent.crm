import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { 
  Tag, 
  X, 
  CheckCircle2, 
  Info, 
  ShieldCheck,
  Zap,
  FileText
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function OpportunityTypeModal({ isOpen, onClose, onSuccess, isEditing, editingType }) {
  const [name, setName] = useState(editingType?.name || "");
  const [description, setDescription] = useState(editingType?.description || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(editingType?.name || "");
      setDescription(editingType?.description || "");
      setError("");
    }
  }, [isOpen, editingType]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setError("Opportunity type name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const url = isEditing 
        ? `${API_BASE_URL}/opportunity-types/${editingType.id}` 
        : `${API_BASE_URL}/opportunity-types`;
      const method = isEditing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          is_active: true,
        }),
      });

      if (response.ok) {
        sessionStorage.setItem('newlyCreatedOppType', name);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to save opportunity type");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .opptype-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .opptype-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: opptypeSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes opptypeSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .opptype-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .opptype-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .opptype-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .opptype-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .opptype-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .opptype-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .opptype-close {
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

        .opptype-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body */
        .opptype-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .opptype-body::-webkit-scrollbar {
          width: 6px;
        }
        .opptype-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .opptype-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Container */
        .opptype-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        /* Cards */
        .opptype-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .opptype-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .opptype-card-number {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .opptype-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .opptype-card-body {
          padding: 28px;
        }

        /* Form elements */
        .opptype-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 24px;
        }

        .opptype-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .opptype-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .opptype-input,
        .opptype-textarea {
          padding: 0 16px;
          border: 1.5px solid #e4e2f0;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .opptype-input {
          height: 48px;
        }

        .opptype-textarea {
          padding: 12px 16px;
          resize: vertical;
          min-height: 100px;
        }

        .opptype-input:focus,
        .opptype-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .opptype-hint {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        /* Error banner */
        .opptype-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .opptype-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .opptype-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        /* Info card */
        .opptype-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .opptype-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .opptype-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .opptype-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .opptype-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        /* Footer */
        .opptype-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .opptype-btn {
          height: 48px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .opptype-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .opptype-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .opptype-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .opptype-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .opptype-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .opptype-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .opptype-header {
            padding: 0 20px;
          }
          .opptype-body {
            padding: 0 20px;
          }
          .opptype-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .opptype-btn {
            width: 100%;
            justify-content: center;
          }
          .opptype-container {
            margin: 20px auto;
          }
          .opptype-card-body {
            padding: 24px 20px;
          }
          .opptype-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="opptype-overlay" onClick={handleClose}>
        <div className="opptype-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="opptype-header">
            <div className="opptype-header-left">
              <div className="opptype-header-icon">
                <Tag size={18} />
              </div>
              <h2 className="opptype-title">
                {isEditing ? "Modify Opportunity Type" : `Create New ${getDoctypeAlias('Opportunity Type')}`}
                <span className="opptype-subtitle">— Define classification category</span>
              </h2>
            </div>
            <button className="opptype-close" onClick={handleClose}>—</button>
          </div>

          {/* body */}
          <div className="opptype-body">
            <div className="opptype-container">
              {/* Error Banner */}
              {error && (
                <div className="opptype-error">
                  <div className="opptype-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="opptype-error-text">{error}</div>
                </div>
              )}

              {/* Card 1: Opportunity Type Specifications */}
              <div className="opptype-card">
                <div className="opptype-card-header">
                  <div className="opptype-card-number">1</div>
                  <div className="opptype-card-title">Type Specifications</div>
                </div>
                <div className="opptype-card-body">
                  <div className="opptype-group">
                    <label className="opptype-label opptype-label-required">Type Name</label>
                    <input
                      type="text"
                      className="opptype-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., New Business, Existing Business, Upgrade"
                      autoFocus
                    />
                    <div className="opptype-hint">Unique identifier for this opportunity classification</div>
                  </div>

                  <div className="opptype-group">
                    <label className="opptype-label">Description</label>
                    <textarea
                      className="opptype-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe when to use this opportunity type..."
                    />
                    <div className="opptype-hint">Optional: Provide context for this classification</div>
                  </div>
                </div>
              </div>

              {/* Card 2: Information */}
              <div className="opptype-info-card">
                <div className="opptype-info-body">
                  <div className="opptype-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="opptype-info-text">
                    <strong>System Tip</strong><br />
                    Opportunity types help categorize deals and track sales performance across different business segments. These classifications will be available when creating new opportunities.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="opptype-footer">
            <button 
              type="button" 
              className="opptype-btn opptype-btn-secondary" 
              onClick={handleClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="opptype-btn opptype-btn-primary" 
              onClick={handleSave} 
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="opptype-spinner"></div>
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  {isEditing ? "Update Type" : "Create Type"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}



