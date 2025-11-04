import { User, Permission, Role } from '@/types';

/**
 * Check if user has a specific permission
 */
export const hasPermission = (
  user: User | null,
  requiredPermission: string
): boolean => {
  if (!user || !user.roles) return false;

  return user.roles.some((role) =>
    role.permissions.some(
      (permission) =>
        permission.name === requiredPermission ||
        `${permission.resource}:${permission.action}` === requiredPermission
    )
  );
};

/**
 * Check if user has any of the specified permissions
 */
export const hasAnyPermission = (
  user: User | null,
  requiredPermissions: string[]
): boolean => {
  if (!user || !requiredPermissions || requiredPermissions.length === 0) {
    return false;
  }

  return requiredPermissions.some((permission) =>
    hasPermission(user, permission)
  );
};

/**
 * Check if user has all of the specified permissions
 */
export const hasAllPermissions = (
  user: User | null,
  requiredPermissions: string[]
): boolean => {
  if (!user || !requiredPermissions || requiredPermissions.length === 0) {
    return false;
  }

  return requiredPermissions.every((permission) =>
    hasPermission(user, permission)
  );
};

/**
 * Check if user has a specific role
 */
export const hasRole = (user: User | null, roleName: string): boolean => {
  if (!user || !user.roles) return false;

  return user.roles.some((role) => role.name === roleName);
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (user: User | null, roleNames: string[]): boolean => {
  if (!user || !roleNames || roleNames.length === 0) return false;

  return roleNames.some((roleName) => hasRole(user, roleName));
};

/**
 * Check if user has all of the specified roles
 */
export const hasAllRoles = (user: User | null, roleNames: string[]): boolean => {
  if (!user || !roleNames || roleNames.length === 0) return false;

  return roleNames.every((roleName) => hasRole(user, roleName));
};

/**
 * Get all permissions for a user (flattened from all roles)
 */
export const getUserPermissions = (user: User | null): Permission[] => {
  if (!user || !user.roles) return [];

  const permissionsMap = new Map<string, Permission>();

  user.roles.forEach((role) => {
    role.permissions.forEach((permission) => {
      permissionsMap.set(permission.id, permission);
    });
  });

  return Array.from(permissionsMap.values());
};

/**
 * Get all role names for a user
 */
export const getUserRoles = (user: User | null): string[] => {
  if (!user || !user.roles) return [];
  return user.roles.map((role) => role.name);
};

/**
 * Check if user can perform action on resource
 */
export const canPerformAction = (
  user: User | null,
  resource: string,
  action: string
): boolean => {
  return hasPermission(user, `${resource}:${action}`);
};
