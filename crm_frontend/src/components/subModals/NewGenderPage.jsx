import { useState } from "react";
import { 
  Users, 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Zap,
  UserCircle2
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewGenderPage({ onSuccess, onCancel }) {
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!gender.trim()) {
      setError("Identity specification required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/genders`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ name: gender.trim(), is_active: true }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Database synchronization failed");
      }
      
      if (onSuccess) onSuccess(gender.trim());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-overlay">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .registration-overlay {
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

        .form-max-width {
          width: 100%;
          max-width: 580px;
        }

        .dismiss-action {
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

        .dismiss-action:hover { color: #e11d48; transform: translateX(-4px); }

        .premium-header-group { margin-bottom: 48px; }

        .premium-header-group h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1.5px;
        }

        .premium-header-group p {
          color: #64748b;
          font-size: 16px;
          margin-top: 12px;
          font-weight: 500;
          line-height: 1.6;
        }

        .registration-glass-card {
          background: white;
          border-radius: 32px;
          border: 1px solid #e2e8f0;
          padding: 48px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .input-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 40px;
        }

        .input-stack label {
          font-size: 14px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .premium-neat-input {
          height: 64px;
          padding: 0 24px;
          border-radius: 20px;
          border: 2px solid #f1f5f9;
          font-size: 16px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s;
          background: #f8fafc;
        }

        .premium-neat-input:focus {
          border-color: #4361ee;
          background: white;
          box-shadow: 0 0 0 5px rgba(67, 97, 238, 0.1);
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

        .registration-tip {
          display: flex;
          gap: 20px;
          padding: 24px;
          background: #eef2ff;
          border-radius: 24px;
          border: 1px solid #e0e7ff;
          margin-bottom: 48px;
        }

        .tip-content-p h4 {
          margin: 0 0 6px 0;
          font-size: 15px;
          font-weight: 700;
          color: #4361ee;
        }

        .tip-content-p p {
          margin: 0;
          font-size: 14px;
          color: #6366f1;
          line-height: 1.6;
        }

        .action-flex-row {
          display: flex;
          gap: 20px;
        }

        .btn-reg-base {
          height: 64px;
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

        .btn-reg-secondary {
          background: white;
          border: 2px solid #f1f5f9;
          color: #64748b;
        }

        .btn-reg-secondary:hover { background: #f8fafc; border-color: #e2e8f0; color: #1e293b; }

        .btn-reg-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 12px 20px -5px rgba(67, 97, 238, 0.3);
        }

        .btn-reg-primary:hover:not(:disabled) {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 30px -10px rgba(67, 97, 238, 0.4);
        }

        .btn-reg-primary:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }

        .loader-s {
          width: 24px; height: 24px; border: 3.5px solid rgba(255,255,255,0.3); border-top-color: white;
          border-radius: 50%; animation: spin-r 0.8s linear infinite;
        }
        @keyframes spin-r { to { transform: rotate(360deg); } }
      `}</style>

      <div className="form-max-width">
        <div className="dismiss-action" onClick={onCancel}>
          <X size={22} />
          <span>Discard Entry</span>
        </div>

        <div className="premium-header-group">
          <h1>Identity Classification</h1>
          <p>Define gender attributes to ensure inclusive and accurate profile management within your ecosystem.</p>
        </div>

        <div className="registration-glass-card">
          <form onSubmit={handleSave}>
            {error && (
              <div className="error-toast-p">
                <ShieldCheck size={22} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-stack">
              <label>Classification Label *</label>
              <input
                type="text"
                className="premium-neat-input"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                placeholder="e.g. Non-binary, Male, Female"
                autoFocus
                required
              />
            </div>

            <div className="registration-tip">
              <Zap size={28} color="#4361ee" style={{ flexShrink: 0 }} />
              <div className="tip-content-p">
                <h4>Data Governance</h4>
                <p>
                  Consistent classification labels improve demographic reporting and targeted campaign performance.
                </p>
              </div>
            </div>

            <div className="action-flex-row">
              <button
                type="button"
                className="btn-reg-base btn-reg-secondary"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn-reg-base btn-reg-primary" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loader-s"></div>
                    Syncing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={22} />
                    Confirm Label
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