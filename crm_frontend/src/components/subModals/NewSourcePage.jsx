import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Magnet,
  Zap,
  Target,
  ArrowLeft
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewSourcePage({ onSuccess, onCancel }) {
  const navigate = useNavigate();
  const [sourceName, setSourceName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!sourceName.trim()) {
      setError("Origin identification required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/sources`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          name: sourceName.trim(), 
          description: description.trim(),
          is_active: true 
        }),
      });

      if (res.ok) {
        if (onSuccess) onSuccess(sourceName.trim());
        else navigate(-1);
      } else {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Source creation failed");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAction = () => {
    if (onCancel) onCancel();
    else navigate(-1);
  };

  return (
    <div className="source-registration-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .source-registration-page {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: #f8fafc;
          padding: 60px 40px;
          font-family: 'Inter', sans-serif;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          z-index: 2000;
          overflow-y: auto;
        }

        .form-max-width-p {
          width: 100%;
          max-width: 620px;
        }

        .back-nav-p {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 40px;
          transition: all 0.2s;
          width: fit-content;
        }

        .back-nav-p:hover { color: #e11d48; transform: translateX(-4px); }

        .premium-form-header-p { margin-bottom: 48px; }

        .premium-form-header-p h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1.5px;
        }

        .premium-form-header-p p {
          color: #64748b;
          font-size: 16px;
          margin-top: 12px;
          font-weight: 500;
          line-height: 1.6;
        }

        .registration-card-p {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          padding: 48px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .section-tag-p {
          font-family: 'Outfit', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: #10b981;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          background: #ecfdf5;
          padding: 8px 16px;
          border-radius: 12px;
          width: fit-content;
        }

        .input-stack-p {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 32px;
        }

        .input-stack-p label {
          font-size: 14px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .premium-neat-input-p {
          height: 60px;
          padding: 0 24px;
          border-radius: 18px;
          border: 2px solid #f1f5f9;
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
          background: #f8fafc;
        }

        .premium-neat-input-p:focus {
          border-color: #10b981;
          background: white;
          box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.1);
        }

        .premium-textarea-p {
          height: 120px;
          padding: 20px 24px;
          border-radius: 18px;
          border: 2px solid #f1f5f9;
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
          background: #f8fafc;
          resize: none;
        }

        .premium-textarea-p:focus {
          border-color: #10b981;
          background: white;
          box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.1);
        }

        .error-toast-p {
          background: #fff1f2;
          color: #e11d48;
          padding: 18px 24px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 14px;
          border: 1.5px solid #fecdd3;
        }

        .info-card-p {
          display: flex;
          gap: 20px;
          padding: 24px;
          background: #f0fdfa;
          border-radius: 24px;
          border: 1px solid #ccfbf1;
          margin-bottom: 40px;
        }

        .info-content-p h4 {
          margin: 0 0 6px 0;
          font-size: 15px;
          font-weight: 700;
          color: #0f766e;
        }

        .info-content-p p {
          margin: 0;
          font-size: 14px;
          color: #134e4a;
          line-height: 1.6;
        }

        .btn-flex-row-p {
          display: flex;
          gap: 20px;
        }

        .btn-reg-p {
          height: 60px;
          padding: 0 32px;
          border-radius: 20px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          flex: 1;
          border: none;
        }

        .btn-reg-cancel-p {
          background: white;
          border: 2px solid #f1f5f9;
          color: #64748b;
        }

        .btn-reg-cancel-p:hover { background: #f8fafc; border-color: #e2e8f0; color: #1e293b; }

        .btn-reg-save-p {
          background: #10b981;
          color: white;
          box-shadow: 0 12px 20px -5px rgba(16, 185, 129, 0.3);
        }

        .btn-reg-save-p:hover:not(:disabled) {
          background: #059669;
          transform: translateY(-2px);
          box-shadow: 0 20px 30px -10px rgba(16, 185, 129, 0.4);
        }

        .btn-reg-save-p:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }

        .loader-spin-p {
          width: 24px; height: 24px; border: 3.5px solid rgba(255,255,255,0.3); border-top-color: white;
          border-radius: 50%; animation: spin-r 0.8s linear infinite;
        }
        @keyframes spin-r { to { transform: rotate(360deg); } }
      `}</style>

      <div className="form-max-width-p">
        <div className="back-nav-p" onClick={handleCancelAction}>
          <ArrowLeft size={22} />
          <span>Back to Channels</span>
        </div>

        <div className="premium-form-header-p">
          <h1>Configure Acquisition Channel</h1>
          <p>Define new lead origins to refine your marketing attribution and sales intelligence.</p>
        </div>

        <div className="registration-card-p">
          <div className="section-tag-p">
            <Target size={18} />
            <span>Channel Identity</span>
          </div>

          <form onSubmit={handleSave}>
            {error && (
              <div className="error-toast-p">
                <ShieldCheck size={22} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-stack-p">
              <label>Channel Name (Origin) *</label>
              <input
                type="text"
                className="premium-neat-input-p"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="e.g. Google Search, LinkedIn Ads, Direct Mail"
                autoFocus
                required
              />
            </div>

            <div className="input-stack-p">
              <label>Internal Description (Optional)</label>
              <textarea
                className="premium-textarea-p"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe how this channel is managed..."
              />
            </div>

            <div className="info-card-p">
              <Magnet size={28} color="#10b981" style={{ flexShrink: 0 }} />
              <div className="info-content-p">
                <h4>Attribution Logic</h4>
                <p>
                  Precise channel naming ensures that lead conversion rates and ROI can be tracked accurately across your entire pipeline.
                </p>
              </div>
            </div>

            <div className="btn-flex-row-p">
              <button
                type="button"
                className="btn-reg-p btn-reg-cancel-p"
                onClick={handleCancelAction}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn-reg-p btn-reg-save-p" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loader-spin-p"></div>
                    Establishing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={22} />
                    Create Channel
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}