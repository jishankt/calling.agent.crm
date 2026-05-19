import { usePermissions } from "../hooks/usePermissions";

export function PermissionGuard({ permissions, fallback = null, children }) {
  const userPermissions = usePermissions();
  
  const hasPermission = () => {
    for (const perm of permissions) {
      switch(perm) {
        case 'create_lead':
          if (!userPermissions.canCreateLeads) return false;
          break;
        case 'edit_all_leads':
          if (!userPermissions.canEditAllLeads) return false;
          break;
        case 'delete_lead':
          if (!userPermissions.canDeleteAllLeads) return false;
          break;
        case 'manage_users':
          if (!userPermissions.canManageUsers) return false;
          break;
        case 'view_reports':
          if (!userPermissions.canViewReports) return false;
          break;
        default:
          return false;
      }
    }
    return true;
  };
  
  if (!hasPermission()) {
    return fallback;
  }
  
  return children;
}

