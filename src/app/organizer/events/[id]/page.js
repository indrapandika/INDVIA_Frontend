'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Edit,
  Users,
  Calendar,
} from 'lucide-react';

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  if (num <= 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

export default function OrganizerEventDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [eventRes, regRes] = await Promise.all([
        api.get(`/events/${id}`),
        api.get('/registrations'),
      ]);

      const evData = eventRes.data.data || eventRes.data;
      const allRegs = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];

      setEvent(evData);
      setRegistrations(
        allRegs.filter((r) => Number(r.event_id) === Number(evData?.event_id || id))
      );
    } catch {
      showToast('Gagal memuat detail acara dan daftar peserta.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchData();
  }, [id, fetchData]);

  const summary = useMemo(() => {
    let paidCount = 0;
    let pendingCount = 0;
    let totalRevenue = 0;

    registrations.forEach((reg) => {
      const st = (reg.status || '').toLowerCase();
      if (['paid', 'approved'].includes(st)) {
        paidCount += 1;
        totalRevenue += Number(reg.transaction?.amount ?? event?.price ?? 0);
      } else if (['pending_payment', 'pending'].includes(st)) {
        pendingCount += 1;
      }
    });

    return { paidCount, pendingCount, totalRevenue };
  }, [registrations, event?.price]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return registrations;
    if (statusFilter === 'paid') {
      return registrations.filter((r) =>
        ['paid', 'approved'].includes((r.status || '').toLowerCase())
      );
    }
    return registrations.filter((r) => (r.status || '').toLowerCase() === statusFilter);
  }, [registrations, statusFilter]);

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/organizer/events"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Acara</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/organizer/events/${id}/checkers`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#050807] hover:bg-[#15803D] text-[#A3E635] hover:text-white text-xs font-semibold rounded-full transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Kelola Checker</span>
            </Link>
            <Link
              href={`/organizer/events/${id}/edit`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-xs font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Acara</span>
            </Link>
            <button
              type="button"
              onClick={fetchData}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F4F7F5] hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-xs font-semibold rounded-full transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Header Info Acara Obsidian INDVIA */}
        <div className="relative bg-[#050807] text-white rounded-[28px] p-6 sm:p-8 overflow-hidden shadow-xl">
          <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#22C55E]/20 blur-[100px]" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white">
                {event?.category?.category_name || 'Acara'}
              </span>
              <span className="px-3 py-1 text-[11px] font-semibold rounded-full bg-[#22C55E]/15 text-[#A3E635] border border-[#22C55E]/35">
                Verifikasi Otomatis Midtrans
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {event?.title || `Detail Acara #${id}`}
            </h1>

            <p className="text-xs text-slate-300 mt-2.5 flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                {event?.event_datetime || '-'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#A3E635]" />
                Kuota: {event?.quota || 0} Peserta
              </span>
            </p>
          </div>
        </div>

        {/* Ringkasan Statistik Acara Ini */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-[24px] bg-emerald-50 border border-[#22C55E]/40 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] mb-1.5">
              <Banknote className="w-4 h-4" />
              <span>Total Pendapatan Lunas</span>
            </div>
            <div className="font-display text-2xl font-bold text-[#14532D]">
              {formatRupiah(summary.totalRevenue)}
            </div>
          </div>

          <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
              <span>Peserta Lunas (Tiket Terbit)</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900">
              {summary.paidCount}
            </div>
          </div>

          <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Menunggu Pembayaran</span>
            </div>
            <div className="font-display text-2xl font-bold text-slate-900">
              {summary.pendingCount}
            </div>
          </div>
        </div>

        {/* Filter Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `Semua (${registrations.length})` },
              { key: 'paid', label: `Lunas (${summary.paidCount})` },
              { key: 'pending_payment', label: `Menunggu Bayar (${summary.pendingCount})` },
              { key: 'cancelled', label: 'Dibatalkan' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                  statusFilter === tab.key
                    ? 'bg-[#15803D] text-white shadow-md shadow-[#15803D]/20'
                    : 'bg-[#F4F7F5] text-slate-600 border border-slate-200 hover:border-[#22C55E] hover:text-[#15803D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Tiket QR diterbitkan otomatis setelah pembayaran lunas.
          </p>
        </div>

        {/* Tabel Daftar Peserta (Read-Only Monitoring) */}
        <div className="bg-white border border-slate-200/90 rounded-[24px] overflow-hidden shadow-xs">
          {loading ? (
            <div className="py-14 text-center text-slate-500 animate-pulse font-medium">
              Memuat data peserta...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-14 text-center text-sm text-slate-500">
              Belum ada pendaftar pada kategori status ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7F5] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-4 font-bold">Peserta</th>
                    <th className="p-4 font-bold">Tier / Metode</th>
                    <th className="p-4 font-bold">Order ID &amp; Nominal</th>
                    <th className="p-4 font-bold">Status Pembayaran</th>
                    <th className="p-4 font-bold">Kode Tiket</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((reg) => {
                    const st = (reg.status || '').toLowerCase();
                    const isPaid = ['paid', 'approved'].includes(st);

                    return (
                      <tr
                        key={reg.registration_id}
                        className="text-slate-700 hover:bg-emerald-50/35 transition-colors"
                      >
                        <td className="p-4">
                          <div className="font-bold text-slate-900">{reg.user?.name || '-'}</div>
                          <div className="text-[11px] text-slate-500">{reg.user?.email || '-'}</div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-[#15803D]">
                            {reg.transaction?.presale_name || 'Reguler'} &bull; {reg.quantity || 1}{' '}
                            Tiket
                          </div>
                          <div className="text-[11px] uppercase text-slate-400 font-medium">
                            {reg.transaction?.payment_type || '-'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-display text-sm font-bold text-slate-900">
                            {formatRupiah(reg.transaction?.amount ?? 0)}
                          </div>
                          <div className="font-mono text-[11px] text-slate-400">
                            {reg.transaction?.order_id || '-'}
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full font-bold uppercase text-[10px] border ${
                              isPaid
                                ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                                : st === 'pending_payment'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {isPaid ? 'Lunas' : st.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4 font-mono">
                          {Array.isArray(reg.tickets) && reg.tickets.length > 0 ? (
                            <div className="space-y-1">
                              {reg.tickets.map((t) => (
                                <div
                                  key={t.ticket_id}
                                  className="inline-block mr-1 px-2.5 py-0.5 rounded-full bg-[#F4F7F5] border border-slate-200 text-[#15803D] font-bold text-[11px]"
                                >
                                  {t.ticket_code}
                                </div>
                              ))}
                            </div>
                          ) : reg.ticket?.ticket_code ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F4F7F5] border border-slate-200 text-[#15803D] font-bold text-[11px]">
                              {reg.ticket.ticket_code}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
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