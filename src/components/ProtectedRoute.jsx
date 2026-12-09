'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const ROLE_ID_TO_CANONICAL = {
  1: 'admin',
  2: 'organizer',
  3: 'participant',
  4: 'checker',
};

const ROLE_ALIAS_TO_CANONICAL = {
  '1': 'admin',
  admin: 'admin',
  administrator: 'admin',
  '2': 'organizer',
  organizer: 'organizer',
  penyelenggara: 'organizer',
  '3': 'participant',
  participant: 'participant',
  peserta: 'participant',
  user: 'participant',
  '4': 'checker',
  checker: 'checker',
};

function normalizeRoleToken(value) {
  if (value === null || value === undefined) return '';
  const key = String(value).trim().toLowerCase();
  return ROLE_ALIAS_TO_CANONICAL[key] || key;
}

function resolveUserRole(user) {
  if (!user) return '';

  if (user.role_id !== undefined && user.role_id !== null) {
    const byId = ROLE_ID_TO_CANONICAL[Number(user.role_id)];
    if (byId) return byId;
  }

  if (typeof user.role?.role_name === 'string' && user.role.role_name.trim() !== '') {
    return normalizeRoleToken(user.role.role_name);
  }

  if (typeof user.role === 'string' && user.role.trim() !== '') {
    return normalizeRoleToken(user.role);
  }

  return '';
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  allowedRoleIds,
  roles,
}) {
  const router = useRouter();
  const auth = useAuth();
  const user = auth?.user ?? null;
  const isLoading = Boolean(auth?.loading ?? auth?.isLoading ?? false);

  const normalizedAllowedRoles = useMemo(() => {
    const rawList = allowedRoles ?? allowedRoleIds ?? roles ?? [];
    if (!Array.isArray(rawList)) return [];
    return rawList.map(normalizeRoleToken).filter(Boolean);
  }, [allowedRoles, allowedRoleIds, roles]);

  const userRole = useMemo(() => resolveUserRole(user), [user]);

  const isAuthorized = useMemo(() => {
    if (!user) return false;
    if (normalizedAllowedRoles.length === 0) return true;
    return normalizedAllowedRoles.includes(userRole);
  }, [user, normalizedAllowedRoles, userRole]);

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    if (!isAuthorized) {
      if (userRole === 'admin') {
        router.replace('/admin');
      } else if (userRole === 'organizer') {
        router.replace('/organizer/events');
      } else if (userRole === 'checker') {
        router.replace('/checker');
      } else {
        router.replace('/');
      }
    }
  }, [isLoading, user, isAuthorized, userRole, router]);

  if (isLoading || !user || !isAuthorized) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-500 animate-pulse">
          Memverifikasi akses akun...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}