'use client';

import { usePermission } from '@/hooks/usePermission';

interface CanProps {
  children: React.ReactNode;
  permission?: string;
  permissions?: string[];
  role?: string;
  roles?: string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
}

/**
 * Component to conditionally render content based on user permissions/roles
 * 
 * Usage:
 * <Can permission="user:create">
 *   <CreateUserButton />
 * </Can>
 * 
 * <Can permissions={["user:create", "user:update"]} requireAll={false}>
 *   <UserManagementPanel />
 * </Can>
 */
export const Can: React.FC<CanProps> = ({
  children,
  permission,
  permissions,
  role,
  roles,
  requireAll = false,
  fallback = null,
}) => {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
    hasAnyRole,
    hasAllRoles,
  } = usePermission();

  let hasAccess = true;

  // Check single permission
  if (permission) {
    hasAccess = hasPermission(permission);
  }

  // Check multiple permissions
  if (permissions && permissions.length > 0) {
    hasAccess = requireAll
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  // Check single role
  if (role) {
    hasAccess = hasAccess && hasRole(role);
  }

  // Check multiple roles
  if (roles && roles.length > 0) {
    hasAccess = hasAccess && (requireAll ? hasAllRoles(roles) : hasAnyRole(roles));
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};
