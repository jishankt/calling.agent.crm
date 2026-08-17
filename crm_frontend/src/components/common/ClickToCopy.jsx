import React, { useState } from 'react';

const ClickToCopy = ({ text, children, disabled }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
      <div style={{ width: '100%' }}>
        {children}
      </div>

      {/* If disabled, overlay a transparent div to capture clicks! */}
      {disabled && text && (
        <div
          onClick={handleCopy}
          title="Click to copy"
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            cursor: 'pointer',
            zIndex: 10, // Ensure it sits above the disabled input
            pointerEvents: 'auto'
          }}
        />
      )}

      {copied && (
        <div style={{
          position: 'absolute',
          top: '-25px',
          right: '0px',
          background: '#10b981',
          color: 'white',
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          pointerEvents: 'none',
          animation: 'fadeInOut 2s ease-in-out',
          zIndex: 1000
        }}>
          Copied!
        </div>
      )}
      <style>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(5px); }
          15% { opacity: 1; transform: translateY(0); }
          85% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
};

export default ClickToCopy;
