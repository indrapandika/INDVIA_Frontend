'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  Ticket,
  Clock,
  Upload,
  XCircle,
  CheckCircle2,
  Calendar,
  QrCode,
  Printer,
} from 'lucide-react';

const STATUS_CONFIG = {
  paid: {
    label: 'Aktif / Lunas',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  approved: {
    label: 'Aktif / Lunas',
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  pending: {
    label: 'Menunggu Verifikasi',
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  pending_payment: {
    label: 'Menunggu Pembayaran',
    cls: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  expired: {
    label: 'Kedaluwarsa (> 2 Jam)',
    cls: 'bg-slate-100 text-slate-600 border-slate-300',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'bg-red-50 text-red-700 border-red-200',
  },
  rejected: {
    label: 'Pembayaran Ditolak',
    cls: 'bg-red-50 text-red-700 border-red-200',
  },
};

export default function MyTicketsPage() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchTickets = useCallback(async () => {
    try {
      const res = await api.get('/my-tickets');
      const data = res.data?.data || res.data || [];
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat daftar tiket.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleUploadProof = async (registrationId, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Ukuran bukti pembayaran maksimal 5 MB.', 'error');
      return;
    }

    setUploadingId(registrationId);
    try {
      const formData = new FormData();
      formData.append('payment_proof', file);

      const res = await api.post(`/registrations/${registrationId}/payment-proof`, formData, {
        headers: { 'Content-Type': undefined },
      });

      showToast(res.data?.message || 'Bukti pembayaran berhasil diunggah!', 'success');
      await fetchTickets();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengunggah bukti bayar.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleCancelOrder = async (registrationId) => {
    if (!window.confirm('Batalkan pesanan ini? Kuota tiket akan dikembalikan.')) return;

    setCancellingId(registrationId);
    try {
      const res = await api.patch(`/registrations/${registrationId}/cancel`);
      showToast(res.data?.message || 'Pesanan berhasil dibatalkan.', 'success');
      await fetchTickets();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan pesanan.', 'error');
    } finally {
      setCancellingId(null);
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

  return (
    <ProtectedRoute allowedRoles={['participant', 'organizer', 'admin', 'user']}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
            Dompet E-Ticket
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Tiket &amp; Riwayat Pendaftaran Saya
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Tunjukkan QR Code E-Ticket kepada petugas Checker saat acara berlangsung (Ongoing).
          </p>

          {loading ? (
            <div className="py-12 text-center text-slate-500 animate-pulse text-sm">
              Memuat tiket Anda...
            </div>
          ) : tickets.length === 0 ? (
            <div className="mt-6 py-12 px-4 text-center bg-[#F4F7F5] rounded-2xl border border-slate-200">
              <Ticket className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-700 font-semibold text-sm">Belum ada tiket terdaftar</p>
              <p className="text-slate-500 text-xs mt-1 mb-4">
                Jelajahi katalog acara dan amankan tiket Anda sekarang.
              </p>
              <Link
                href="/"
                className="inline-flex items-center px-5 py-2.5 rounded-full bg-[#15803D] text-white text-xs font-semibold"
              >
                Lihat Katalog Acara
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {tickets.map((reg) => {
                const st = (reg.status || '').toLowerCase();
                const badge = STATUS_CONFIG[st] || {
                  label: st,
                  cls: 'bg-slate-100 text-slate-700 border-slate-200',
                };
                const isPaid = ['paid', 'approved'].includes(st);
                const isPending = ['pending', 'pending_payment'].includes(st);
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                  reg.ticket_code || ''
                )}`;

                return (
                  <div
                    key={reg.registration_id}
                    className="p-5 rounded-3xl border border-slate-200 bg-[#F4F7F5]/60 hover:bg-white transition-all flex flex-col md:flex-row justify-between gap-5"
                  >
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-0.5 text-[11px] font-bold uppercase rounded-full border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-[#A3E635] font-mono text-[11px] font-semibold">
                          {reg.ticket_code}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          • {reg.quantity} Tiket ({formatRupiah(reg.total_price)})
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {reg.event?.title || 'Acara INDVIA'}
                      </h2>

                      <p className="text-xs text-slate-600 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>Jadwal: {reg.event?.event_datetime || '-'}</span>
                      </p>

                      {isPending && reg.expires_at && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Batas pembayaran hingga: <strong>{formatDateTime(reg.expires_at)}</strong>
                          </span>
                        </div>
                      )}

                      {/* Audit Trail Waktu */}
                      <div className="pt-1 text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                        <span>Dipesan: {formatDateTime(reg.created_at)}</span>
                        {reg.verified_at && (
                          <span className="text-emerald-700 font-medium">
                            Diverifikasi: {formatDateTime(reg.verified_at)}
                          </span>
                        )}
                        {reg.checked_in_at && (
                          <span className="text-sky-700 font-semibold">
                            Sudah Check-in: {formatDateTime(reg.checked_in_at)}
                          </span>
                        )}
                        {reg.cancelled_at && (
                          <span className="text-red-600">
                            Dibatalkan/Exp: {formatDateTime(reg.cancelled_at)}
                          </span>
                        )}
                      </div>

                      {/* Aksi Unggah Bukti Bayar / Batalkan */}
                      {isPending && (
                        <div className="pt-2 flex flex-wrap items-center gap-2.5">
                          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingId === reg.registration_id
                                ? 'Mengunggah...'
                                : reg.payment_proof
                                ? 'Ganti Bukti Bayar'
                                : 'Upload Bukti Bayar'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              disabled={uploadingId === reg.registration_id}
                              onChange={(e) =>
                                handleUploadProof(reg.registration_id, e.target.files?.[0])
                              }
                              className="hidden"
                            />
                          </label>

                          <button
                            type="button"
                            disabled={cancellingId === reg.registration_id}
                            onClick={() => handleCancelOrder(reg.registration_id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>
                              {cancellingId === reg.registration_id
                                ? 'Membatalkan...'
                                : 'Batalkan Pesanan'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Panel QR Code E-Ticket */}
                    {isPaid && (
                      <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-slate-200 shrink-0 min-w-[170px]">
                        <img
                          src={qrUrl}
                          alt={`QR ${reg.ticket_code}`}
                          className="w-28 h-28 object-contain mb-2"
                        />
                        <span className="text-[11px] font-mono font-bold text-slate-800">
                          {reg.ticket_code}
                        </span>
                        {reg.checked_in_at ? (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-sky-700">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>SUDAH MASUK</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] hover:underline cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Cetak Tiket</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}