import React from 'react';
import { useAuthStore } from '@/store/authStore';

interface PermissionGateProps {
  children: React.ReactNode;
  permissions?: string | string[];
  roles?: string | string[]
  requireAll?: boolean;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
}) => {
  const { user } = useAuthStore();

  if (!user) return null;

  const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];
  const requiredRoles = Array.isArray(roles) ? roles : [roles];

  // Defensive: permissions may be undefined if the API response didn't include them
  // (e.g. stale persisted auth state or partial response).
  const userPermissions: string[] = Array.isArray(user.permissions) ? user.permissions : [];
  const userRoles = Array.isArray(user.roles) ? user.roles : [];

  const hasRoles =
    requiredRoles.length > 0
      ? requireAll
        ? requiredRoles.every((r) => userRoles.some((ur) => ur.slug === r))
        : requiredRoles.some((r) => userRoles.some((ur) => ur.slug === r))
      : true;

  const hasPermissions =
    requiredPermissions.length > 0
      ? requireAll
        ? requiredPermissions.every((p) => userPermissions.includes(p))
        : requiredPermissions.some((p) => userPermissions.includes(p))
      : true;

  // Both roles AND permissions specified → use OR logic by default, AND when requireAll
  if (requiredRoles.length > 0 && requiredPermissions.length > 0) {
    if (requireAll && (!hasRoles || !hasPermissions)) return null;
    if (!requireAll && !hasRoles && !hasPermissions) return null;
  } else if (!hasRoles || !hasPermissions) {
    return null;
  }

  return <>{children}</>;
};
