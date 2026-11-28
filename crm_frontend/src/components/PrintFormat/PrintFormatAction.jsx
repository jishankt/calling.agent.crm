// src/components/PrintFormat/PrintFormatAction.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useDocTypePermissions } from '../../hooks/usePermissions';

export default function PrintFormatAction({
  doctype,
  recordId,
  label = 'Print',
  className = '',
  style = {},
  onBeforeOpen,
  children,
}) {
  const navigate = useNavigate();
  const { canRead, loaded } = useDocTypePermissions(doctype);

  if (loaded && !canRead) {
    return null;
  }

  const handleClick = (e) => {
    if (onBeforeOpen) onBeforeOpen(e);
    if (!doctype || !recordId) return;
    navigate(`/print/${encodeURIComponent(doctype)}/${encodeURIComponent(recordId)}`);
  };

  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={handleClick}
      title={`Print ${doctype}`}
    >
      {children || (
        <>
          <Printer size={14} /> {label}
        </>
      )}
    </button>
  );
}

