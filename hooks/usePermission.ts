import { useAuthStore } from '@/store/authStore';
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  hasRole,
  hasAnyRole,
  hasAllRoles,
  canPerformAction,
} from '@/lib/utils/permissions';

/**
 * Custom hook for checking user permissions and roles
 */
export const usePermission = () => {
  const { user } = useAuthStore();

  return {
    user,
    hasPermission: (permission: string) => hasPermission(user, permission),
    hasAnyPermission: (permissions: string[]) => hasAnyPermission(user, permissions),
    hasAllPermissions: (permissions: string[]) => hasAllPermissions(user, permissions),
    hasRole: (role: string) => hasRole(user, role),
    hasAnyRole: (roles: string[]) => hasAnyRole(user, roles),
    hasAllRoles: (roles: string[]) => hasAllRoles(user, roles),
    canPerformAction: (resource: string, action: string) => canPerformAction(user, resource, action),
  };
};
