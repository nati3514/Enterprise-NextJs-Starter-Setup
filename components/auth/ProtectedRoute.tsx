'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { hasAnyPermission, hasAnyRole } from '@/lib/utils/permissions';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requiredRoles?: string[];
  requireAll?: boolean; // If true, user must have ALL permissions/roles. If false, ANY will suffice
  fallbackUrl?: string;
}

/**
 * Component to protect routes based on authentication and permissions
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermissions = [],
  requiredRoles = [],
  requireAll = false,
  fallbackUrl = '/login',
}) => {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    // Check authentication
    if (!isAuthenticated || !user) {
      router.push(fallbackUrl);
      return;
    }

    // Check permissions
    if (requiredPermissions.length > 0) {
      const hasAccess = requireAll
        ? requiredPermissions.every((perm) => hasAnyPermission(user, [perm]))
        : hasAnyPermission(user, requiredPermissions);

      if (!hasAccess) {
        router.push('/unauthorized');
        return;
      }
    }

    // Check roles
    if (requiredRoles.length > 0) {
      const hasAccess = requireAll
        ? requiredRoles.every((role) => hasAnyRole(user, [role]))
        : hasAnyRole(user, requiredRoles);

      if (!hasAccess) {
        router.push('/unauthorized');
        return;
      }
    }
  }, [isLoading, isAuthenticated, user, requiredPermissions, requiredRoles]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render children until auth is verified
  if (!isAuthenticated || !user) {
    return null;
  }

  return <>{children}</>;
};
