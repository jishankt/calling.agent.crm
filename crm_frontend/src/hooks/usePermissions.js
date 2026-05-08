import { useEffect, useState } from 'react';

export function usePermissions() {
  const [permissions, setPermissions] = useState({
    role: 'user',
    email: '',
    userId: null,
    canViewAllLeads: false,
    canEditAllLeads: false,
    canDeleteAllLeads: false,
    canCreateLeads: true,
    canManageUsers: false,
    canViewReports: false,
  });

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const role = payload.role;
        const email = payload.sub;
        const userId = payload.user_id;

        const isAdmin = role === 'super_admin' || role === 'superadmin' || role === 'admin' || role === 'Administrator' || role === 'System Admin';
        const isManager = role === 'sales_manager';
        const isSupport = role === 'support_agent';

        setPermissions({
          role,
          email,
          userId,
          canViewAllLeads: isAdmin || isManager,
          canEditAllLeads: isAdmin || isManager,
          canDeleteAllLeads: isAdmin,
          canCreateLeads: !isSupport,
          canManageUsers: isAdmin,
          canViewReports: isAdmin || isManager,
        });
      } catch (error) {
        console.error('Failed to decode token', error);
      }
    }
  }, []);

  return permissions;
}

export function canEditLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canEditAllLeads) return true;
  return leadOwner === currentUserEmail;
}

export function canViewLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canViewAllLeads) return true;
  return leadOwner === currentUserEmail;
}

export function canDeleteLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canDeleteAllLeads) return true;
  return leadOwner === currentUserEmail;
}