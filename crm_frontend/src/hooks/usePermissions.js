import { useMemo } from 'react';
import { usePermissionContext } from '../components/context/PermissionContext';

export function usePermissions() {
  const ctx = usePermissionContext();

  return useMemo(() => {
    const isAdmin = Boolean(ctx.isAdmin);
    const perms = ctx.permissions || {};
    const leadPerms = perms.Lead || perms.lead || {};
    const userPerms = perms.User || perms.user || {};

    const canViewAllLeads =
      isAdmin || (Boolean(leadPerms.read) && !Boolean(leadPerms.read_if_owner));
    const canEditAllLeads =
      isAdmin || (Boolean(leadPerms.write) && !Boolean(leadPerms.write_if_owner));
    const canDeleteAllLeads =
      isAdmin || (Boolean(leadPerms.delete) && !Boolean(leadPerms.delete_if_owner));
    const canCreateLeads = ctx.loaded
      ? isAdmin || Boolean(leadPerms.create)
      : false;
    const canManageUsers =
      isAdmin || Boolean(userPerms.create) || Boolean(userPerms.write);
    const canViewReports = isAdmin || Boolean(leadPerms.report) || Boolean(leadPerms.read);

    return {
      role: ctx.role || 'user',
      roles: ctx.roles || [],
      email: ctx.email || '',
      userId: ctx.userId ?? null,
      isAdmin,
      loading: Boolean(ctx.loading),
      loaded: Boolean(ctx.loaded),
      permissions: perms,
      hasPermission: ctx.hasPermission,
      refreshPermissions: ctx.refreshPermissions,
      canViewAllLeads,
      canEditAllLeads,
      canDeleteAllLeads,
      canCreateLeads,
      canManageUsers,
      canViewReports,
    };
  }, [ctx]);
}

/**
 * Universal hook providing resolved permissions for any DocType.
 * Supports read, create, write, delete, submit, cancel, amend.
 */
export function useDocTypePermissions(doctype) {
  const { hasPermission, loaded, loading, isAdmin, refreshPermissions } = usePermissions();

  return useMemo(() => {
    const canRead = loaded ? (isAdmin || hasPermission(doctype, 'read')) : false;
    const canCreate = loaded ? (isAdmin || hasPermission(doctype, 'create')) : false;
    const canWrite = loaded ? (isAdmin || hasPermission(doctype, 'write')) : false;
    const canDelete = loaded ? (isAdmin || hasPermission(doctype, 'delete')) : false;
    const canSubmit = loaded ? (isAdmin || hasPermission(doctype, 'submit')) : false;
    const canCancel = loaded ? (isAdmin || hasPermission(doctype, 'cancel')) : false;
    const canAmend = loaded ? (isAdmin || hasPermission(doctype, 'amend')) : false;

    return {
      loading: Boolean(loading),
      loaded: Boolean(loaded),
      isAdmin: Boolean(isAdmin),
      canRead,
      canCreate,
      canWrite,
      canDelete,
      canSubmit,
      canCancel,
      canAmend,
      hasPermission: (action) => hasPermission(doctype, action),
      refreshPermissions,
    };
  }, [doctype, hasPermission, loaded, loading, isAdmin, refreshPermissions]);
}

export function canEditLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canEditAllLeads) return true;
  if (permissions.hasPermission && !permissions.hasPermission('Lead', 'write')) {
    return false;
  }
  return leadOwner === currentUserEmail;
}

export function canViewLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canViewAllLeads) return true;
  if (permissions.hasPermission && !permissions.hasPermission('Lead', 'read')) {
    return false;
  }
  return leadOwner === currentUserEmail;
}

export function canDeleteLead(permissions, leadOwner, currentUserEmail) {
  if (permissions.canDeleteAllLeads) return true;
  if (permissions.hasPermission && !permissions.hasPermission('Lead', 'delete')) {
    return false;
  }
  return leadOwner === currentUserEmail;
}
