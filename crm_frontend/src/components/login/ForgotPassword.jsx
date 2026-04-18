import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const styles = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  .forgot-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f5f7fa 0%, #e9edf2 100%);
    padding: 20px;
  }

  .forgot-card {
    background: white;
    border-radius: 16px;
    padding: 40px;
    width: 100%;
    max-width: 460px;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.02);
    transition: transform 0.2s ease;
  }

  .forgot-card:hover {
    transform: translateY(-2px);
  }

  .forgot-icon {
    width: 48px;
    height: 48px;
    background: #e8f4ff;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 24px;
  }

  .forgot-icon svg {
    width: 24px;
    height: 24px;
    stroke: #2490ef;
    fill: none;
    stroke-width: 1.8;
  }

  .forgot-title {
    font-size: 28px;
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 8px;
    letter-spacing: -0.3px;
  }

  .forgot-subtitle {
    font-size: 14px;
    color: #64748b;
    margin-bottom: 32px;
    line-height: 1.5;
  }

  .form-group {
    margin-bottom: 28px;
  }

  .form-label {
    display: block;
    font-size: 13px;
    font-weight: 500;
    color: #334155;
    margin-bottom: 8px;
  }

  .input-wrapper {
    position: relative;
    width: 100%;
  }

  .input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    stroke: #94a3b8;
    fill: none;
    stroke-width: 1.8;
    pointer-events: none;
    z-index: 1;
  }

  .form-input {
    width: 100%;
    padding: 12px 16px 12px 44px;
    border: 1.5px solid #e2e8f0;
    border-radius: 10px;
    font-size: 14px;
    font-family: inherit;
    color: #1e293b;
    background: white;
    transition: all 0.2s;
    box-sizing: border-box;
  }

  .form-input:focus {
    outline: none;
    border-color: #2490ef;
    box-shadow: 0 0 0 3px rgba(36,144,239,0.1);
  }

  .form-input::placeholder {
    color: #94a3b8;
  }

  .form-input:disabled {
    background: #f8fafc;
    cursor: not-allowed;
  }

  .btn {
    width: 100%;
    padding: 12px;
    background: #1e293b;
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    font-family: inherit;
    box-sizing: border-box;
  }

  .btn:hover:not(:disabled) {
    background: #0f172a;
    transform: translateY(-1px);
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .back-link {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 24px;
    color: #64748b;
    text-decoration: none;
    font-size: 14px;
    cursor: pointer;
    transition: color 0.2s;
  }

  .back-link:hover {
    color: #2490ef;
  }

  .back-link svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    stroke-width: 2;
  }

  .error-message {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #c5221f;
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 13px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .error-message svg {
    width: 16px;
    height: 16px;
    stroke: #c5221f;
    fill: none;
    stroke-width: 2;
    flex-shrink: 0;
  }

  .success-message {
    background: #e6f9f0;
    border: 1px solid #a8e6c5;
    color: #0f6e56;
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 13px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .success-message svg {
    width: 16px;
    height: 16px;
    stroke: #0f6e56;
    fill: none;
    stroke-width: 2;
    flex-shrink: 0;
  }

  @media (max-width: 480px) {
    .forgot-card {
      padding: 28px 20px;
    }
    
    .forgot-title {
      font-size: 24px;
    }

    .forgot-subtitle {
      font-size: 13px;
    }

    .form-input {
      padding: 10px 14px 10px 40px;
      font-size: 14px;
    }

    .input-icon {
      left: 12px;
      width: 16px;
      height: 16px;
    }

    .btn {
      padding: 10px;
      font-size: 14px;
    }
  }
`;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!email) {
      setError('Email address is required');
      setLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      
      if (response.ok) {
        setSuccess('Password reset link has been sent to your email address.');
        setTimeout(() => {
          navigate('/');
        }, 4000);
      } else {
        setError(data.detail || 'Unable to process request. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="forgot-container">
        <div className="forgot-card">
          <div className="forgot-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          
          <h1 className="forgot-title">Forgot password?</h1>
          <p className="forgot-subtitle">
            Enter your email address and we'll send you a link to reset your password.
          </p>
          
          {error && (
            <div className="error-message">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}
          
          {success && (
            <div className="success-message">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              {success}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-wrapper">
                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>
            
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
          
          <div className="back-link" onClick={() => navigate('/')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to sign in
          </div>
        </div>
      </div>
    </>
  );
}