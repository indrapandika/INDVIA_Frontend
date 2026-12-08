'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { loadMidtransSnap } from '@/utils/midtrans';
import { useEventStore } from '@/store/useEventStore';
import {
  CreditCard,
  RefreshCw,
  Ticket,
  XCircle,
  Calendar,
  ArrowUpRight,
  Receipt,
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

const statusBadgeMap = {
  paid: {
    label: 'Lunas / Tiket Aktif',
    cls: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  },
  approved: {
    label: 'Disetujui / Tiket Aktif',
    cls: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  },
  pending_payment: {
    label: 'Menunggu Pembayaran',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  pending: {
    label: 'Pending',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  expired: {
    label: 'Kedaluwarsa',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'bg-red-50 text-red-600 border-red-200',
  },
  refunded: {
    label: 'Dibatalkan & Refund',
    cls: 'bg-purple-50 text-purple-700 border-purple-200',
  },
};

export default function ParticipantRegistrationsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const invalidateCatalog = useEventStore((s) => s.invalidateCatalog);

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchRegistrations = useCallback(async () => {
    try {
      const res = await api.get('/registrations');
      setRegistrations(Array.isArray(res.data) ? res.data : res.data.data || []);
    } catch {
      showToast('Gagal memuat riwayat pendaftaran Anda.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const handlePayNow = async (reg) => {
    const snapToken = reg.transaction?.snap_token;
    const orderId = reg.transaction?.order_id;
    if (!snapToken || !orderId) {
      showToast('Token pembayaran tidak ditemukan.', 'error');
      return;
    }

    setBusyId(reg.registration_id);
    try {
      const snap = await loadMidtransSnap();
      snap.pay(snapToken, {
        onSuccess: async (result) => {
          try {
            await api.post(`/payments/${orderId}/sync`, {
              snap_result: result,
            });
            invalidateCatalog();
            showToast('Pembayaran lunas! Tiket QR Code Anda telah terbit.', 'success');
            router.push('/participant/tickets');
          } catch (syncErr) {
            const msg =
              syncErr.response?.data?.message ||
              'Pembayaran diproses. Klik Cek Status untuk memperbarui tiket.';
            showToast(msg, 'info');
            invalidateCatalog();
            fetchRegistrations();
          }
        },
        onPending: async () => {
          await api.post(`/payments/${orderId}/sync`).catch(() => {});
          showToast('Instruksi pembayaran dibuat. Selesaikan sebelum batas waktu.', 'info');
          fetchRegistrations();
        },
        onError: () => showToast('Pembayaran gagal.', 'error'),
        onClose: () => fetchRegistrations(),
      });
    } catch (err) {
      showToast(err.message || 'Gagal membuka jendela Midtrans.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSyncPayment = async (reg) => {
    const orderId = reg.transaction?.order_id;
    if (!orderId) return;

    setBusyId(reg.registration_id);
    try {
      const res = await api.post(`/payments/${orderId}/sync`);
      showToast(res.data.message || 'Status pembayaran diperbarui.', 'info');
      invalidateCatalog();
      fetchRegistrations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyinkronkan status pembayaran.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (reg, isRefund = false) => {
    const confirmText = isRefund
      ? `Batalkan pendaftaran "${reg.event?.title}" dan ajukan refund? Tiket QR Anda akan langsung dinonaktifkan.`
      : `Batalkan pendaftaran untuk acara "${reg.event?.title}"?`;

    if (!confirm(confirmText)) return;

    setBusyId(reg.registration_id);
    try {
      const res = await api.patch(`/registrations/${reg.registration_id}`, {
        status: isRefund ? 'refunded' : 'cancelled',
      });
      invalidateCatalog();
      showToast(res.data?.message || 'Pendaftaran berhasil dibatalkan.', 'success');
      fetchRegistrations();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan pendaftaran.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const canRefundRegistration = (reg) => {
    const statusKey = (reg.status || '').toLowerCase();
    if (!['paid', 'approved'].includes(statusKey)) return false;

    const hasCheckedIn =
      Array.isArray(reg.tickets) && reg.tickets.length > 0
        ? reg.tickets.some((t) => Boolean(t.attendance))
        : Boolean(reg.ticket?.attendance);

    if (hasCheckedIn) return false;

    if (reg.event?.event_datetime) {
      const eventTime = new Date(reg.event.event_datetime.replace(' ', 'T'));
      if (!Number.isNaN(eventTime.getTime()) && Date.now() >= eventTime.getTime()) {
        return false;
      }
    }

    const paidAtStr = reg.transaction?.paid_at || reg.created_at;
    if (!paidAtStr) return false;
    const paidTime = new Date(paidAtStr.replace(' ', 'T'));
    if (Number.isNaN(paidTime.getTime())) return false;

    const diffHours = (Date.now() - paidTime.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
  };

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
              Riwayat Transaksi
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Pendaftaran &amp; Pembayaran Saya
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Selesaikan pembayaran Midtrans untuk menerbitkan Tiket QR Code secara otomatis.
            </p>
          </div>

          <Link
            href="/participant/tickets"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 hover:border-[#22C55E] text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors self-start sm:self-auto"
          >
            <Ticket className="w-4 h-4 text-[#16A34A]" />
            <span>Buka Tiket Saya</span>
          </Link>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 animate-pulse font-medium">
            Memuat pendaftaran...
          </div>
        ) : registrations.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[#F4F7F5] border border-slate-200/80 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#16A34A] mx-auto shadow-xs">
              <Receipt className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-slate-900">
                Anda belum mendaftar acara apa pun.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Temukan seminar, konser, atau workshop favoritmu di katalog INDVIA.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-sm font-semibold rounded-full shadow-lg shadow-[#16A34A]/25 transition-all"
            >
              <span>Jelajahi Katalog Acara</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {registrations.map((reg) => {
              const statusKey = (reg.status || '').toLowerCase();
              const badge = statusBadgeMap[statusKey] || {
                label: reg.status,
                cls: 'bg-slate-100 text-slate-600 border-slate-200',
              };
              const isPaid = ['paid', 'approved'].includes(statusKey);
              const isPendingPay = statusKey === 'pending_payment';
              const tx = reg.transaction;

              return (
                <div
                  key={reg.registration_id}
                  className="bg-white border border-slate-200/90 hover:border-[#22C55E]/50 rounded-[24px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs hover:shadow-[0_16px_40px_-15px_rgba(21,128,61,0.12)] transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-3 py-1 text-[11px] font-bold rounded-full border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="px-3 py-1 text-[11px] font-bold rounded-full bg-[#F4F7F5] text-slate-700 border border-slate-200">
                        {reg.quantity || 1} Tiket
                      </span>
                      {tx?.presale_name && (
                        <span className="px-3 py-1 text-[11px] font-bold rounded-full bg-lime-100 text-[#3F6212] border border-lime-200">
                          {tx.presale_name}
                        </span>
                      )}
                      {tx?.order_id && (
                        <span className="text-xs font-mono text-slate-400">{tx.order_id}</span>
                      )}
                    </div>

                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {reg.event?.title || `Acara #${reg.event_id}`}
                    </h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#16A34A]" />
                        {reg.event?.event_datetime || '-'}
                      </span>
                      <span className="font-display text-sm font-bold text-[#15803D]">
                        {formatRupiah(tx?.amount ?? reg.event?.price ?? 0)}
                      </span>
                      {tx?.payment_type && (
                        <span className="uppercase text-slate-400 font-semibold">
                          Metode: {tx.payment_type}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isPaid && (
                      <>
                        <Link
                          href="/participant/tickets"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-xs font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all"
                        >
                          <Ticket className="w-4 h-4" />
                          <span>Lihat Tiket QR</span>
                        </Link>

                        {canRefundRegistration(reg) && (
                          <button
                            type="button"
                            disabled={busyId === reg.registration_id}
                            onClick={() => handleCancel(reg, Number(tx?.amount || 0) > 0)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>
                              {Number(tx?.amount || 0) > 0 ? 'Batal & Refund (24j)' : 'Batalkan'}
                            </span>
                          </button>
                        )}
                      </>
                    )}

                    {isPendingPay && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handlePayNow(reg)}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white text-xs font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Bayar Sekarang</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handleSyncPayment(reg)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#F4F7F5] hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-xs font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Cek Status</span>
                        </button>

                        <button
                          type="button"
                          disabled={busyId === reg.registration_id}
                          onClick={() => handleCancel(reg)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Batalkan</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}