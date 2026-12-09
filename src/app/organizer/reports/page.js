'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { exportToCsv } from '@/utils/exportCsv';
import {
  Download,
  BarChart3,
  Ticket,
  Receipt,
  Wallet,
  Calendar,
  Users,
} from 'lucide-react';

const STATUS_BADGES = {
  published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ongoing: 'bg-sky-50 text-sky-700 border-sky-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-300',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function OrganizerReportsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/organizer/reports');
        const data = res.data?.data || res.data || [];
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        showToast(err.response?.data?.message || 'Gagal memuat data laporan.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [showToast]);

  const filteredEvents = useMemo(() => {
    if (statusFilter === 'all') return events;
    return events.filter((ev) => (ev.status || '').toLowerCase() === statusFilter);
  }, [events, statusFilter]);

  const totals = useMemo(() => {
    return filteredEvents.reduce(
      (acc, ev) => {
        acc.transactions += Number(ev.registrations_count || 0);
        acc.tickets += Number(ev.registrations_sum_quantity || 0);
        acc.revenue += Number(ev.total_revenue || 0);
        return acc;
      },
      { transactions: 0, tickets: 0, revenue: 0 }
    );
  }, [filteredEvents]);

  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const handleExportCsv = () => {
    if (filteredEvents.length === 0) {
      showToast('Tidak ada data laporan untuk diekspor.', 'error');
      return;
    }

    const headers = [
      'Judul Acara',
      'Kategori',
      'Tanggal & Waktu',
      'Status',
      'Kuota',
      'Jumlah Transaksi (Akun)',
      'Total Tiket Terjual',
      'Total Pendapatan (Rp)',
    ];

    const rows = filteredEvents.map((ev) => [
      ev.title,
      ev.category?.category_name || '-',
      ev.event_datetime,
      (ev.status || '').toUpperCase(),
      ev.quota,
      ev.registrations_count || 0,
      ev.registrations_sum_quantity || 0,
      ev.total_revenue || 0,
    ]);

    exportToCsv(
      `laporan-acara-indvia-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
    showToast('Laporan CSV berhasil diunduh!', 'success');
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
                Laporan Penjualan
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Laporan &amp; Rekapitulasi Acara
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Mencakup seluruh acara aktif, selesai (Completed), maupun dibatalkan (Cancelled).
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Ekspor CSV</span>
            </button>
          </div>

          {/* Kartu Ringkasan Metrik */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                <BarChart3 className="w-4 h-4 text-[#16A34A]" />
                <span>Total Acara</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{filteredEvents.length}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                <Receipt className="w-4 h-4 text-sky-600" />
                <span>Jumlah Transaksi</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{totals.transactions}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                <Ticket className="w-4 h-4 text-amber-600" />
                <span>Total Tiket Terjual</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{totals.tickets}</p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] mb-1">
                <Wallet className="w-4 h-4 text-[#15803D]" />
                <span>Total Pendapatan Lunas</span>
              </div>
              <p className="text-xl font-bold text-[#14532D]">{formatRupiah(totals.revenue)}</p>
            </div>
          </div>

          {/* Filter Status */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {['all', 'published', 'ongoing', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize border transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#050807] text-[#A3E635] border-[#050807]'
                    : 'bg-[#F4F7F5] text-slate-600 border-slate-200 hover:bg-slate-200/70'
                }`}
              >
                {status === 'all' ? 'Semua Status' : status}
              </button>
            ))}
          </div>

          {/* Tabel Laporan */}
          {loading ? (
            <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
              Memuat data laporan...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm bg-[#F4F7F5] rounded-2xl">
              Belum ada data acara pada filter status ini.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7F5] border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                    <th className="py-3.5 px-4">Acara</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Kuota</th>
                    <th className="py-3.5 px-4 text-right">Transaksi</th>
                    <th className="py-3.5 px-4 text-right">Tiket Terjual</th>
                    <th className="py-3.5 px-4 text-right">Pendapatan</th>
                    <th className="py-3.5 px-4 text-center">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredEvents.map((ev) => {
                    const st = (ev.status || '').toLowerCase();
                    return (
                      <tr key={ev.event_id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{ev.title}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{ev.category?.category_name || 'Umum'}</span>
                            <span>•</span>
                            <Calendar className="w-3 h-3 inline" />
                            <span>{ev.event_datetime}</span>
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase rounded-full border ${
                              STATUS_BADGES[st] || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                          {ev.quota}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                          {ev.registrations_count || 0} akun
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                          {ev.registrations_sum_quantity || 0} tiket
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-[#15803D]">
                          {formatRupiah(ev.total_revenue)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Link
                            href={`/organizer/events/${ev.event_id}/participants`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#15803D] text-xs font-semibold transition-colors"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Pendaftar</span>
                          </Link>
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