'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Users, Trash2, Shield } from 'lucide-react';

const getRoleBadge = (roleId, roleName) => {
  const num = Number(roleId);
  if (num === 1 || roleName === 'admin') {
    return { label: 'Administrator', cls: 'bg-[#050807] text-[#A3E635] border-[#050807]' };
  }
  if (num === 2 || roleName === 'organizer') {
    return { label: 'Organizer', cls: 'bg-emerald-50 text-[#15803D] border-emerald-200' };
  }
  if (num === 4 || roleName === 'checker') {
    return { label: 'Checker', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
  }
  return { label: 'Participant', cls: 'bg-[#F4F7F5] text-slate-700 border-slate-200' };
};

export default function ManageUsersPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/users');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setUsers(data);
    } catch (error) {
      showToast('Gagal memuat daftar pengguna dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, newRoleId) => {
    setUpdatingId(userId);
    try {
      await api.patch(`/users/${userId}`, { role_id: Number(newRoleId) });
      showToast('Role pengguna berhasil diperbarui.', 'success');
      fetchUsers();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal mengubah role pengguna.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Yakin ingin menghapus akun "${name}" secara permanen?`)) return;

    try {
      await api.delete(`/users/${userId}`);
      showToast(`Akun ${name} berhasil dihapus.`, 'success');
      fetchUsers();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal menghapus pengguna.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-start gap-3.5 pb-6 border-b border-slate-100">
          <div className="p-3 rounded-2xl bg-[#050807] text-[#A3E635] shadow-md shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-block px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
              Admin Workspace
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Kelola Pengguna
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Pantau dan atur hak akses (role) untuk Administrator, Organizer, Checker, dan Participant.
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-[24px] overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-12 text-center text-slate-500 animate-pulse font-medium">
              Memuat daftar pengguna...
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-slate-500">Tidak ada data pengguna.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F4F7F5] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4 font-bold">ID</th>
                    <th className="px-6 py-4 font-bold">Nama Lengkap</th>
                    <th className="px-6 py-4 font-bold">Email</th>
                    <th className="px-6 py-4 font-bold">Role</th>
                    <th className="px-6 py-4 font-bold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const isSelf = Number(currentUser?.user_id) === Number(u.user_id);
                    const currentRoleId = Number(u.role_id) || 3;
                    const roleBadge = getRoleBadge(currentRoleId, u.role?.role_name);

                    return (
                      <tr
                        key={u.user_id}
                        className="hover:bg-emerald-50/35 transition-colors"
                      >
                        <td className="px-6 py-4 font-mono text-xs text-slate-400">
                          #{u.user_id}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span>{u.name}</span>
                            {isSelf && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200">
                                <Shield className="w-3 h-3" />
                                Anda
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 text-xs sm:text-sm">{u.email}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${roleBadge.cls}`}
                          >
                            {roleBadge.label}
                          </span>
                          {/* <select
                            disabled={isSelf || updatingId === u.user_id}
                            value={currentRoleId}
                            onChange={(e) => handleRoleChange(u.user_id, e.target.value)}
                            className="px-3 py-1.5 bg-[#F4F7F5] border border-slate-200 rounded-full text-xs text-slate-900 focus:outline-none focus:border-[#22C55E] disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value={1}>Administrator</option>
                            <option value={2}>Organizer</option>
                            <option value={3}>Participant</option>
                          </select> */}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            // disabled={isSelf}
                            disabled
                            // onClick={() => handleDelete(u.user_id, u.name)}
                            onClick={() => {}}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-red-50 hover:bg-red-100 disabled:opacity-40 text-red-600 border border-red-200 rounded-full text-xs font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Nonaktifkan</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}