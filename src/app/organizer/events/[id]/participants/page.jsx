'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { exportToCsv } from '@/utils/exportCsv';
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
} from 'lucide-react';

export default function EventParticipantsPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [eventInfo, setEventInfo] = useState(null);
  const [summary, setSummary] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchParticipants = useCallback(async () => {
    try {
      const res = await api.get(`/events/${id}/participants`);
      setEventInfo(res.data?.event || null);
      setSummary(res.data?.summary || null);
      setParticipants(res.data?.participants || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat daftar pendaftar.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchParticipants();
  }, [id, fetchParticipants]);

  const handleVerify = async (registrationId, action) => {
    setProcessingId(registrationId);
    try {
      const res = await api.patch(`/registrations/${registrationId}/verify`, { action });
      showToast(res.data?.message || 'Status transaksi diperbarui.', 'success');
      await fetchParticipants();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses verifikasi.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const handleExportParticipantsCsv = () => {
    if (participants.length === 0) {
      showToast('Belum ada data pendaftar untuk diekspor.', 'error');
      return;
    }

    const headers = [
      'Kode Tiket',
      'Nama Peserta',
      'Email',
      'Jumlah Tiket',
      'Total Bayar (Rp)',
      'Status',
      'Waktu Daftar',
      'Waktu Verifikasi Bayar',
      'Waktu Check-in QR',
      'Waktu Batal / Expired',
    ];

    const rows = participants.map((reg) => [
      reg.ticket_code || '-',
      reg.user?.name || '-',
      reg.user?.email || '-',
      reg.quantity,
      reg.total_price,
      (reg.status || '').toUpperCase(),
      formatDateTime(reg.created_at),
      formatDateTime(reg.verified_at),
      formatDateTime(reg.checked_in_at),
      formatDateTime(reg.cancelled_at),
    ]);

    const slug = eventInfo?.slug || `event-${id}`;
    exportToCsv(`pendaftar-${slug}.csv`, headers, rows);
    showToast('Daftar pendaftar CSV berhasil diunduh!', 'success');
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/organizer/events"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Acara</span>
          </Link>

          <button
            type="button"
            onClick={handleExportParticipantsCsv}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV Pendaftar</span>
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
            Manajemen Peserta &amp; Audit Trail
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {eventInfo?.title || 'Kelola Pendaftar Acara'}
          </h1>

          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 my-6">
              <div className="p-3.5 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500">Transaksi Aktif</p>
                <p className="text-lg font-bold text-slate-900">{summary.total_transactions}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500">Tiket Dipesan</p>
                <p className="text-lg font-bold text-slate-900">{summary.total_tickets_booked}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <p className="text-[11px] font-semibold text-[#15803D]">Tiket Lunas</p>
                <p className="text-lg font-bold text-[#14532D]">{summary.total_tickets_paid}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200">
                <p className="text-[11px] font-semibold text-sky-700">Sudah Check-in</p>
                <p className="text-lg font-bold text-sky-900">
                  {summary.total_checked_in_tickets}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500">Sisa Kuota</p>
                <p className="text-lg font-bold text-slate-900">{summary.remaining_quota}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <p className="text-[11px] font-semibold text-[#15803D]">Pendapatan</p>
                <p className="text-sm font-bold text-[#14532D] mt-1">
                  {formatRupiah(summary.total_revenue)}
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
              Memuat data pendaftar...
            </div>
          ) : participants.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm bg-[#F4F7F5] rounded-2xl">
              Belum ada peserta yang mendaftar pada acara ini.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F7F5] border-b border-slate-200 text-xs font-bold uppercase text-slate-600">
                    <th className="py-3.5 px-4">Peserta &amp; Kode</th>
                    <th className="py-3.5 px-4 text-center">Tiket</th>
                    <th className="py-3.5 px-4 text-right">Total Bayar</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Audit Trail Waktu</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {participants.map((reg) => {
                    const isPending = ['pending', 'pending_payment'].includes(reg.status);
                    const proofUrl = reg.payment_proof
                      ? `${process.env.NEXT_PUBLIC_API_URL || ''}/storage/${reg.payment_proof}`
                      : null;

                    return (
                      <tr key={reg.registration_id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{reg.user?.name || '-'}</p>
                          <p className="text-xs text-slate-500">{reg.user?.email || '-'}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-700">
                            {reg.ticket_code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-bold text-slate-900">
                          {reg.quantity}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-800">
                          {formatRupiah(reg.total_price)}
                          {proofUrl && (
                            <div>
                              <a
                                href={proofUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#15803D] hover:underline mt-1"
                              >
                                <span>Bukti Bayar</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase rounded-full bg-slate-100 text-slate-800">
                            {reg.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 space-y-0.5">
                          <p className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>Daftar: {formatDateTime(reg.created_at)}</span>
                          </p>
                          {reg.verified_at && (
                            <p className="text-emerald-700">
                              Verifikasi: {formatDateTime(reg.verified_at)}
                            </p>
                          )}
                          {reg.checked_in_at && (
                            <p className="text-sky-700 font-medium">
                              Check-in: {formatDateTime(reg.checked_in_at)}
                            </p>
                          )}
                          {reg.cancelled_at && (
                            <p className="text-red-600">
                              Batal/Exp: {formatDateTime(reg.cancelled_at)}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isPending ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={processingId === reg.registration_id}
                                onClick={() => handleVerify(reg.registration_id, 'approve')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Terima</span>
                              </button>
                              <button
                                type="button"
                                disabled={processingId === reg.registration_id}
                                onClick={() => handleVerify(reg.registration_id, 'reject')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Selesai</span>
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