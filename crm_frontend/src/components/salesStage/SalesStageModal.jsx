import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  CheckCircle2, 
  Zap,
  ShieldCheck
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function SalesStageModal({ isOpen = true, onClose, onSuccess, isEditing, editingStage }) {
  const navigate = useNavigate();
  const [name, setName] = useState(editingStage?.name || "");
  const [description, setDescription] = useState(editingStage?.description || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName(editingStage?.name || "");
      setDescription(editingStage?.description || "");
      setError("");
    }
  }, [isOpen, editingStage]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setError("Sales stage name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const url = isEditing 
        ? `${API_BASE_URL}/sales-stages/${editingStage.id}` 
        : `${API_BASE_URL}/sales-stages`;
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
        const savedStage = await response.json();
        if (onSuccess) onSuccess(savedStage.name);
        
        // ?? 4. ?????? ?????? ????????? ??
        if (onClose) {
          onClose(); // ???? ??? ???????? ??? ?????? ????
        } else {
          navigate(-1); // ???????? ???? ??? ???????? ?????? ???????? ?????????? (Opportunity) ?????? ?????
        }

      } else {
        const errData = await response.json();
        throw new Error(errData.detail || "Failed to save sales stage");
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
    
    // ?? 5. ??????? ????????????? ? ?????? ???????? ??
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .salesstage-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .salesstage-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: salesstageSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes salesstageSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .salesstage-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .salesstage-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .salesstage-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .salesstage-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .salesstage-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .salesstage-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .salesstage-close {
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

        .salesstage-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .salesstage-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 32px;
          scroll-behavior: smooth;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .salesstage-body::-webkit-scrollbar {
          width: 6px;
        }
        .salesstage-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .salesstage-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        .salesstage-container {
          max-width: 700px;
          width: 100%;
          margin: 40px auto;
        }

        .salesstage-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .salesstage-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 20px 28px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .salesstage-card-number {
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

        .salesstage-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .salesstage-card-body {
          padding: 28px;
        }

        .salesstage-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 24px;
        }

        .salesstage-label {
          font-size: 12px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .salesstage-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .salesstage-input,
        .salesstage-textarea {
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

        .salesstage-input {
          height: 48px;
        }

        .salesstage-textarea {
          padding: 12px 16px;
          resize: vertical;
          min-height: 100px;
        }

        .salesstage-input:focus,
        .salesstage-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .salesstage-hint {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 4px;
        }

        .salesstage-error {
          background: #fdecea;
          border-left: 4px solid #e74c3c;
          border-radius: 12px;
          padding: 14px 18px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .salesstage-error-icon {
          color: #e74c3c;
          flex-shrink: 0;
        }

        .salesstage-error-text {
          font-size: 13px;
          color: #b02020;
          font-weight: 500;
        }

        .salesstage-info-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .salesstage-info-body {
          padding: 24px 28px;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: linear-gradient(135deg, #faf9fd 0%, #fff 100%);
        }

        .salesstage-info-icon {
          color: #0e8a66;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .salesstage-info-text {
          font-size: 14px;
          color: #6b6884;
          line-height: 1.6;
        }

        .salesstage-info-text strong {
          color: #1c1b2e;
          font-weight: 600;
        }

        .salesstage-footer {
          padding: 20px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }

        .salesstage-btn {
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

        .salesstage-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .salesstage-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .salesstage-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .salesstage-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .salesstage-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .salesstage-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @media (max-width: 768px) {
          .salesstage-header {
            padding: 0 20px;
          }
          .salesstage-body {
            padding: 0 20px;
          }
          .salesstage-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .salesstage-btn {
            width: 100%;
            justify-content: center;
          }
          .salesstage-container {
            margin: 20px auto;
          }
          .salesstage-card-body {
            padding: 24px 20px;
          }
          .salesstage-info-body {
            padding: 20px;
          }
        }
      `}</style>

      <div className="salesstage-overlay" onClick={handleClose}>
        <div className="salesstage-modal" onClick={e => e.stopPropagation()}>
          <div className="salesstage-header">
            <div className="salesstage-header-left">
              <div className="salesstage-header-icon">
                <TrendingUp size={18} />
              </div>
              <h2 className="salesstage-title">
                {isEditing ? "Modify Sales Stage" : `Create New ${getDoctypeAlias('Sales Stage')}`}
                <span className="salesstage-subtitle">— Define sales pipeline stage</span>
              </h2>
            </div>
            <button className="salesstage-close" onClick={handleClose}>—</button>
          </div>

          <div className="salesstage-body">
            <div className="salesstage-container">
              {error && (
                <div className="salesstage-error">
                  <div className="salesstage-error-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="salesstage-error-text">{error}</div>
                </div>
              )}

              <div className="salesstage-card">
                <div className="salesstage-card-header">
                  <div className="salesstage-card-number">1</div>
                  <div className="salesstage-card-title">Stage Specifications</div>
                </div>
                <div className="salesstage-card-body">
                  <div className="salesstage-group">
                    <label className="salesstage-label salesstage-label-required">Stage Name</label>
                    <input
                      type="text"
                      className="salesstage-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Prospecting, Qualification, Negotiation"
                      autoFocus
                    />
                    <div className="salesstage-hint">Unique identifier for this sales stage</div>
                  </div>

                  <div className="salesstage-group">
                    <label className="salesstage-label">Description</label>
                    <textarea
                      className="salesstage-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe this stage in the sales pipeline..."
                    />
                    <div className="salesstage-hint">Optional: Provide context for this stage</div>
                  </div>
                </div>
              </div>

              <div className="salesstage-info-card">
                <div className="salesstage-info-body">
                  <div className="salesstage-info-icon">
                    <Zap size={20} />
                  </div>
                  <div className="salesstage-info-text">
                    <strong>System Tip</strong><br />
                    Sales stages help track opportunity progress through your sales pipeline. These stages will be available when creating or editing opportunities.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="salesstage-footer">
            <button 
              type="button" 
              className="salesstage-btn salesstage-btn-secondary" 
              onClick={handleClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="salesstage-btn salesstage-btn-primary" 
              onClick={handleSave} 
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="salesstage-spinner"></div>
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  {isEditing ? "Update Stage" : "Create Stage"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}



