import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SsoCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get('token') || searchParams.get('access_token');
      const email = searchParams.get('email');

      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('access_token', token);
        if (email) localStorage.setItem('user_email', email);
        localStorage.setItem('login_provider', 'sso');
        window.dispatchEvent(new Event('auth-changed'));
        
        // Immediate redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 100);
      } else {
        navigate('/login', { replace: true });
      }
    } catch (e) {
      console.error('SSO Callback error', e);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0b0f19',
      color: '#ffffff',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ textAlign: 'center', padding: '32px' }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '3px solid rgba(99, 102, 241, 0.2)',
          borderTopColor: '#6366f1',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          margin: '0 auto 16px'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
          Entering Octopus CRM...
        </div>
        <div style={{ color: '#9ca3af', fontSize: '14px' }}>
          Single Sign-On verified. Loading your workspace...
        </div>
      </div>
    </div>
  );
}

