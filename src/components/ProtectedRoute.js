'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const ROLE_ID_MAP = {
  1: 'admin',
  2: 'organizer',
  3: 'participant',
  4: 'checker',
};

function resolveUserRole(user) {
  if (!user) return '';

  if (typeof user.role?.role_name === 'string' && user.role.role_name.trim() !== '') {
    return user.role.role_name.trim().toLowerCase();
  }

  if (typeof user.role === 'string' && user.role.trim() !== '') {
    return user.role.trim().toLowerCase();
  }

  if (user.role_id !== undefined && user.role_id !== null) {
    return ROLE_ID_MAP[Number(user.role_id)] || '';
  }

  return '';
}

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const router = useRouter();
  const auth = useAuth();
  const user = auth?.user ?? null;
  const isLoading = Boolean(auth?.loading ?? auth?.isLoading ?? false);

  const normalizedAllowedRoles = useMemo(() => {
    if (!Array.isArray(allowedRoles)) return [];
    return allowedRoles.map((role) => String(role).trim().toLowerCase());
  }, [allowedRoles]);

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