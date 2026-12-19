import React from 'react';
import { usePermissions } from '../hooks/usePermissions';
import { ShieldAlert, Loader2 } from 'lucide-react';

export function PermissionGuard({
  doctype,
  action = 'read',
  permissions,
  adminOnly = false,
  fallback = null,
  isRoute = false,
  children,
}) {
  const {
    hasPermission,
    loaded,
    loading,
    isAdmin,
    canCreateLeads,
    canEditAllLeads,
    canDeleteAllLeads,
    canManageUsers,
    canViewReports,
  } = usePermissions();

  // Admin bypass - administrators have full access to all routes and doctypes immediately
  if (isAdmin) {
    return children;
  }

  // If permissions are still loading and this is a route, render a clean loading spinner
  // to avoid briefly flashing unauthorized content or forms.
  if (!loaded || loading) {
    if (isRoute) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', padding: '32px' }}>
          <Loader2 style={{ width: '32px', height: '32px', color: '#2563eb', animation: 'spin 1s linear infinite', marginBottom: '12px' }} />
          <p style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500 }}>Verifying permissions...</p>
        </div>
      );
    }
    return fallback;
  }

  // DocType or admin-only permission check
  if (adminOnly) {
    if (isRoute) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '32px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <ShieldAlert style={{ width: '32px', height: '32px' }} />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1f2937', marginBottom: '8px' }}>Access Denied</h2>
          <p style={{ fontSize: '14px', color: '#4b5563', maxWidth: '420px', marginBottom: '24px', lineHeight: '1.5' }}>
            Only administrators are authorized to access this page. Please contact your system administrator if you require access.
          </p>
          <button
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.location.href = '/dashboard';
              }
            }}
            style={{ padding: '8px 20px', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '8px', color: '#374151', fontWeight: 500, cursor: 'pointer' }}
          >
            Go Back
          </button>
        </div>
      );
    }
    return fallback;
  }

  // DocType permission check
  if (doctype) {
    const isAllowed = hasPermission(doctype, action);
    if (!isAllowed) {
      if (isRoute) {
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '32px', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <ShieldAlert style={{ width: '32px', height: '32px' }} />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1f2937', marginBottom: '8px' }}>Access Denied</h2>
            <p style={{ fontSize: '14px', color: '#4b5563', maxWidth: '420px', marginBottom: '24px', lineHeight: '1.5' }}>
              You do not have permission to {action === 'read' ? 'view' : action} {doctype} records. Please contact your system administrator if you require access.
            </p>
            <button
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  window.location.href = '/dashboard';
                }
              }}
              style={{ padding: '8px 20px', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '8px', color: '#374151', fontWeight: 500, cursor: 'pointer' }}
            >
              Go Back
            </button>
          </div>
        );
      }
      return fallback;
    }
    return children;
  }

  // Legacy permissions array check
  if (Array.isArray(permissions)) {
    for (const perm of permissions) {
      switch (perm) {
        case 'create_lead':
          if (!canCreateLeads) return fallback;
          break;
        case 'edit_all_leads':
          if (!canEditAllLeads) return fallback;
          break;
        case 'delete_lead':
          if (!canDeleteAllLeads) return fallback;
          break;
        case 'manage_users':
          if (!canManageUsers) return fallback;
          break;
        case 'view_reports':
          if (!canViewReports) return fallback;
          break;
        default:
          return fallback;
      }
    }
    return children;
  }

  return children;
}

/**
 * Route-level wrapper component for protecting DocType routes with Read/Create permissions.
 */
export function DocTypeRoute({ doctype, action = 'read', adminOnly = false, children }) {
  return (
    <PermissionGuard doctype={doctype} action={action} adminOnly={adminOnly} isRoute={true}>
      {children}
    </PermissionGuard>
  );
}

export default PermissionGuard;
