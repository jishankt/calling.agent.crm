import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { API_BASE_URL } from '../../config';

const EmailLogin = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [agreeUpdates, setAgreeUpdates] = useState(false);
    const [agreeTraining, setAgreeTraining] = useState(false);

    const navigate = useNavigate();
    const kyleLogo = '/home.png';

    const googleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setLoading(true);
            try {
                // Fetch profile info from Google API
                const infoRes = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                });
                const googleEmail = infoRes.data.email;
                if (!googleEmail) {
                    alert("Could not retrieve email from Google Account.");
                    return;
                }

                // Authenticate with our backend
                const authRes = await axios.post(`${API_BASE_URL}/auth/google`, { email: googleEmail });
                const data = authRes.data;

                if (data.status === "success") {
                    localStorage.setItem("token", data.access_token);
                    localStorage.setItem("access_token", data.access_token);
                    localStorage.setItem("user_email", data.email);
                    try {
                        const decoded = JSON.parse(atob(data.access_token.split('.')[1]));
                        const userId = decoded.user_id !== undefined ? decoded.user_id : "0";
                        navigate(`/users/${userId}`, { state: { showPasswordPrompt: !decoded.has_password } });
                    } catch (err) {
                        console.error("Token decoding error:", err);
                        navigate("/dashboard");
                    }
                } else if (data.status === "onboarding") {
                    navigate("/onboarding", { state: { email: data.email, user_id: data.user_id } });
                }
            } catch (err) {
                console.error("Google authentication error:", err);
                alert("Google authentication failed. Please try again.");
            } finally {
                setLoading(false);
            }
        },
        onError: () => alert("Google authentication failed. Please try again.")
    });

    const handleContinue = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/auth/initial-signup`, { email });
            const { status, user_id } = response.data;

            if (status === 'exists') {
                navigate('/login', { state: { email, user_id } });
            } else if (status === 'created') {
                navigate('/onboarding', { state: { email, user_id } });
            }
        } catch (error) {
            console.error('Error:', error);
            const errorMsg = error.response?.data?.detail || 'Something went wrong!';
    alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .kyle-root {
          font-family: 'Plus Jakarta Sans', sans-serif;
          height: 100vh;
          width: 100vw;
          display: flex;
          overflow: hidden;
        }

        /* ── LEFT PANEL ── */
        .kyle-left {
          flex: 1;
          position: relative;
          background: linear-gradient(160deg, #0a2540 0%, #0d3b6e 40%, #0a5c8a 75%, #0b7c8a 100%);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px 52px;
          overflow: hidden;
        }

        /* Decorative circles */
        .kyle-left::before {
          content: '';
          position: absolute;
          top: -120px; left: -120px;
          width: 520px; height: 520px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%);
          pointer-events: none;
        }
        .kyle-left::after {
          content: '';
          position: absolute;
          bottom: -80px; right: -80px;
          width: 400px; height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(11,200,200,0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        /* Grid / mesh overlay */
        .kyle-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
        }

        /* Floating accent shapes */
        .kyle-shape {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }
        .kyle-shape-1 {
          width: 180px; height: 180px;
          top: 18%; left: 12%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .kyle-shape-2 {
          width: 90px; height: 90px;
          top: 42%; right: 16%;
          background: rgba(11,200,180,0.12);
          border: 1px solid rgba(11,200,180,0.2);
        }
        .kyle-shape-3 {
          width: 260px; height: 260px;
          bottom: 22%; left: 28%;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
        }

        .kyle-tagline-block {
          position: relative;
          z-index: 2;
        }

        .kyle-brand-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 999px;
          padding: 6px 14px;
          margin-bottom: 24px;
        }
        .kyle-brand-tag span {
          font-size: 12px;
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .kyle-brand-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #34d399;
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.4); }
        }

        .kyle-left h1 {
          font-size: clamp(32px, 3.5vw, 48px);
          font-weight: 800;
          color: #ffffff;
          line-height: 1.15;
          letter-spacing: -0.02em;
          margin-bottom: 16px;
        }
        .kyle-left h1 span {
          color: #34d399;
        }
        .kyle-left p {
          font-size: 15px;
          color: rgba(255,255,255,0.6);
          line-height: 1.7;
          max-width: 380px;
          margin-bottom: 40px;
        }

        .kyle-stats {
          display: flex;
          gap: 32px;
        }
        .kyle-stat {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .kyle-stat-num {
          font-size: 22px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
        }
        .kyle-stat-label {
          font-size: 12px;
          color: rgba(255,255,255,0.45);
          font-weight: 500;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        /* ── RIGHT PANEL ── */
        .kyle-right {
          width: 480px;
          min-width: 420px;
          background: #f7f8fc;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 40px;
          overflow-y: auto;
        }

        .kyle-card {
          width: 100%;
          max-width: 380px;
        }

        .kyle-logo-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 36px;
        }
        .kyle-logo-img {
          height: 36px;
          object-fit: contain;
        }
        .kyle-logo-name {
          font-size: 20px;
          font-weight: 800;
          color: #0a2540;
          letter-spacing: -0.03em;
        }

        .kyle-card h2 {
          font-size: 26px;
          font-weight: 800;
          color: #0a2540;
          letter-spacing: -0.025em;
          margin-bottom: 6px;
        }
        .kyle-card .kyle-sub {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 32px;
          line-height: 1.5;
        }

        /* Form */
        .kyle-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #374151;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .kyle-input {
          width: 100%;
          height: 48px;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          padding: 0 16px;
          font-size: 15px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827;
          background: #ffffff;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          margin-bottom: 14px;
        }
        .kyle-input:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 3px rgba(13,110,253,0.12);
        }
        .kyle-input::placeholder { color: #9ca3af; }

        /* Checkboxes */
        .kyle-check-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 10px;
          cursor: pointer;
        }
        .kyle-check-row input[type="checkbox"] {
          width: 16px; height: 16px;
          margin-top: 2px;
          accent-color: #0d6efd;
          cursor: pointer;
          flex-shrink: 0;
        }
        .kyle-check-row span {
          font-size: 13px;
          color: #4b5563;
          line-height: 1.5;
        }

        /* CTA Button */
        .kyle-btn {
          width: 100%;
          height: 50px;
          background: #22c55e;
          color: #ffffff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px;
          font-weight: 700;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          margin-top: 22px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background 0.2s, transform 0.1s;
          letter-spacing: 0.01em;
        }
        .kyle-btn:hover:not(:disabled) { background: #16a34a; }
        .kyle-btn:active:not(:disabled) { transform: scale(0.98); }
        .kyle-btn:disabled { opacity: 0.65; cursor: not-allowed; }

        .kyle-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider */
        .kyle-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        .kyle-divider hr {
          flex: 1;
          border: none;
          border-top: 1px solid #e5e7eb;
        }
        .kyle-divider span {
          font-size: 12px;
          color: #9ca3af;
          font-weight: 600;
          white-space: nowrap;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        /* Social buttons */
        .kyle-socials {
          display: flex;
          gap: 10px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .kyle-social-btn {
          flex: 1;
          min-width: 44px;
          height: 44px;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.2s, box-shadow 0.15s;
        }
        .kyle-social-btn:hover {
          border-color: #d1d5db;
          box-shadow: 0 2px 8px rgba(0,0,0,0.07);
        }
        .kyle-social-btn img, .kyle-social-btn svg { width: 20px; height: 20px; }

        /* Legal */
        .kyle-legal {
          font-size: 12px;
          color: #9ca3af;
          text-align: center;
          line-height: 1.6;
        }
        .kyle-legal a {
          color: #374151;
          font-weight: 600;
          text-decoration: none;
        }
        .kyle-login-row {
          margin-top: 24px;
          text-align: center;
          font-size: 14px;
          color: #6b7280;
        }
        .kyle-login-row a {
          color: #635BFF;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.15s;
        }
        .kyle-login-row a:hover {
          color: #4f3fc0;
          text-decoration: underline;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .kyle-left { display: none; }
          .kyle-right { width: 100%; min-width: unset; padding: 24px 20px; }
        }
      `}</style>

            <div className="kyle-root">

                {/* ── LEFT PANEL ── */}
                <div className="kyle-left">
                    <div className="kyle-grid" />
                    <div className="kyle-shape kyle-shape-1" />
                    <div className="kyle-shape kyle-shape-2" />
                    <div className="kyle-shape kyle-shape-3" />

                    <div className="kyle-tagline-block">
                        <div className="kyle-brand-tag">
                            <div className="kyle-brand-dot" />
                            <span>Kyle CRM</span>
                        </div>

                        <h1>
                            Your ultimate<br />
                            <span>professional</span><br />
                            workspace
                        </h1>
                        <p>
                            Manage clients, deals, and your team — all in one powerful platform built for modern businesses.
                        </p>

                        <div className="kyle-stats">
                            <div className="kyle-stat">
                                <span className="kyle-stat-num">50K+</span>
                                <span className="kyle-stat-label">Users</span>
                            </div>
                            <div className="kyle-stat">
                                <span className="kyle-stat-num">99.9%</span>
                                <span className="kyle-stat-label">Uptime</span>
                            </div>
                            <div className="kyle-stat">
                                <span className="kyle-stat-num">4.9★</span>
                                <span className="kyle-stat-label">Rating</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── RIGHT PANEL ── */}
                <div className="kyle-right">
                    <div className="kyle-card">

                        {/* Logo */}
                        <div className="kyle-logo-row">
                            {/* <img src={kyleLogo} alt="Kyle Logo" className="kyle-logo-img" /> */}
                            <span className="kyle-logo-name">KYLE</span>
                        </div>

                        <h2>Create your workspace</h2>
                        <p className="kyle-sub">Get started free — no credit card required.</p>

                        {/* Form */}
                        <form onSubmit={handleContinue}>
                            <label className="kyle-label" htmlFor="kyle-email">
                                Your email address
                            </label>
                            <input
                                id="kyle-email"
                                type="email"
                                className="kyle-input"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <label className="kyle-check-row" htmlFor="check-updates">
                                <input
                                    id="check-updates"
                                    type="checkbox"
                                    checked={agreeUpdates}
                                    onChange={(e) => setAgreeUpdates(e.target.checked)}
                                />
                                <span>I agree to receive product updates, special offers, and news via email</span>
                            </label>

                            <label className="kyle-check-row" htmlFor="check-training">
                                <input
                                    id="check-training"
                                    type="checkbox"
                                    checked={agreeTraining}
                                    onChange={(e) => setAgreeTraining(e.target.checked)}
                                />
                                <span>I want to receive training materials</span>
                            </label>

                            <button type="submit" className="kyle-btn" disabled={loading}>
                                {loading ? <div className="kyle-spinner" /> : null}
                                {loading ? 'Processing...' : 'Continue'}
                            </button>
                        </form>

                        <p className="kyle-legal" style={{ marginBottom: '20px' }}>
                            By signing up, you agree to our{' '}
                            <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                        </p>

                        {/* Divider */}
                        <div className="kyle-divider">
                            <hr /><span>Sign up via social account</span><hr />
                        </div>

                        {/* Social buttons */}
                        <div className="kyle-socials">
                            {/* Facebook */}
                            <button className="kyle-social-btn" title="Facebook">
                                <svg viewBox="0 0 24 24" fill="#1877F2">
                                    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.514c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
                                </svg>
                            </button>

                            {/* Google */}
                            <button className="kyle-social-btn" title="Google" onClick={() => googleLogin()}>
                                <svg viewBox="0 0 48 48">
                                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                                    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                                    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
                                </svg>
                            </button>

                            {/* Apple */}
                            <button className="kyle-social-btn" title="Apple">
                                <svg viewBox="0 0 24 24" fill="#000000">
                                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                                </svg>
                            </button>

                            {/* Microsoft 365 */}
                            <button className="kyle-social-btn" title="Microsoft 365">
                                <img src="https://www.svgrepo.com/show/452109/microsoft-office.svg" alt="Office 365" style={{ width: 20, height: 20 }} />
                            </button>

                            {/* Microsoft */}
                            <button className="kyle-social-btn" title="Microsoft">
                                <img src="https://www.svgrepo.com/show/354068/microsoft-icon.svg" alt="Microsoft" style={{ width: 20, height: 20 }} />
                            </button>
                        </div>

                        <div className="kyle-login-row">
                            Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>Log In</a>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default EmailLogin;