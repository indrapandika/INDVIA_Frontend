'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { exportToCsv } from '@/utils/exportCsv';
import {
  Users,
  Briefcase,
  CalendarDays,
  Ticket,
  Wallet,
  Download,
  Search,
  FolderKanban,
} from 'lucide-react';

const ROLE_LABELS = {
  1: { label: 'Administrator', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
  2: { label: 'Organizer', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  3: { label: 'Peserta', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export default function AdminOverviewPage() {
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const res = await api.get('/admin/overview');
        setStats(res.data?.stats || null);
        setAccounts(res.data?.accounts || []);
      } catch (err) {
        showToast(err.response?.data?.message || 'Gagal memuat dashboard admin.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, [showToast]);

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const matchesRole = roleFilter === 'all' || String(acc.role_id) === roleFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (acc.name || '').toLowerCase().includes(q) ||
        (acc.email || '').toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [accounts, roleFilter, search]);

  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const handleExportAccounts = () => {
    if (filteredAccounts.length === 0) {
      showToast('Tidak ada data akun untuk diekspor.', 'error');
      return;
    }

    const headers = [
      'ID Akun',
      'Nama',
      'Email',
      'Peran',
      'Jumlah Acara Dibuat',
      'Jumlah Transaksi Tiket',
      'Tanggal Bergabung',
    ];

    const rows = filteredAccounts.map((acc) => [
      acc.user_id,
      acc.name,
      acc.email,
      ROLE_LABELS[acc.role_id]?.label || `Role ${acc.role_id}`,
      acc.events_count || 0,
      acc.registrations_count || 0,
      acc.created_at ? new Date(acc.created_at).toLocaleDateString('id-ID') : '-',
    ]);

    exportToCsv(`monitoring-akun-indvia-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    showToast('Data akun CSV berhasil diunduh!', 'success');
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-purple-50 text-purple-700 border border-purple-200 mb-2">
                Panel Administrator
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Statistik Global &amp; Monitoring Akun
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Pantau pertumbuhan pengguna, penyelenggara, total tiket terjual, dan transaksi platform.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/admin/categories"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
              >
                <FolderKanban className="w-4 h-4" />
                <span>Kelola Kategori</span>
              </Link>

              <button
                type="button"
                onClick={handleExportAccounts}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor CSV Akun</span>
              </button>
            </div>
          </div>

          {/* Kartu Statistik Global */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
              <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Users className="w-4 h-4 text-slate-700" />
                  <span>Total Peserta</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.total_users}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Briefcase className="w-4 h-4 text-[#16A34A]" />
                  <span>Total Organizer</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.total_organizers}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <CalendarDays className="w-4 h-4 text-sky-600" />
                  <span>Total Acara</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.total_events}</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Ticket className="w-4 h-4 text-amber-600" />
                  <span>Tiket Terjual</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats.total_tickets_sold}</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] mb-1">
                  <Wallet className="w-4 h-4 text-[#15803D]" />
                  <span>Transaksi Platform</span>
                </div>
                <p className="text-lg font-bold text-[#14532D] mt-1">
                  {formatRupiah(stats.total_platform_revenue)}
                </p>
              </div>
            </div>
          )}

          {/* Filter & Pencarian Akun */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'all', label: 'Semua Akun' },
                { key: '1', label: 'Admin' },
                { key: '2', label: 'Organizer' },
                { key: '3', label: 'Peserta' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setRoleFilter(item.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    roleFilter === item.key
                      ? 'bg-[#050807] text-[#A3E635] border-[#050807]'
                      : 'bg-[#F4F7F5] text-slate-600 border-slate-200 hover:bg-slate-200/70'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                placeholder="Cari nama atau email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#F4F7F5] border border-slate-200 rounded-full text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#22C55E]"
              />
            </div>
          </div>

          {/* Tabel Akun */}
          {loading ? (
            <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
              Memuat data akun...
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm bg-[#F4F7F5] rounded-2xl">
              Tidak ada akun yang cocok dengan filter pencarian.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7F5] border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                    <th className="py-3.5 px-4">Nama &amp; Email</th>
                    <th className="py-3.5 px-4">Peran</th>
                    <th className="py-3.5 px-4 text-right">Acara Dibuat</th>
                    <th className="py-3.5 px-4 text-right">Transaksi Tiket</th>
                    <th className="py-3.5 px-4 text-right">Bergabung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredAccounts.map((acc) => {
                    const roleInfo = ROLE_LABELS[acc.role_id] || {
                      label: `Role ${acc.role_id}`,
                      cls: 'bg-slate-100 text-slate-700 border-slate-200',
                    };

                    return (
                      <tr key={acc.user_id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{acc.name}</p>
                          <p className="text-xs text-slate-500">{acc.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-full border ${roleInfo.cls}`}
                          >
                            {roleInfo.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                          {acc.events_count || 0}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                          {acc.registrations_count || 0}
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs text-slate-500">
                          {acc.created_at
                            ? new Date(acc.created_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : '-'}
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