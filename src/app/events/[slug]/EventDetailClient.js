'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import { loadMidtransSnap } from '@/utils/midtrans';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useEventStore } from '@/store/useEventStore';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  User,
  Users,
  Tag,
  Info,
  CheckCircle,
  Banknote,
  FileText,
  Clock,
  Bookmark,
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

export default function EventDetailClient({ eventSlug, initialEvent = null }) {
  const router = useRouter();
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const savedEventIds = useEventStore((s) => s.savedEventIds);
  const hasHydrated = useEventStore((s) => s.hasHydrated);
  const toggleSaveEvent = useEventStore((s) => s.toggleSaveEvent);
  const invalidateCatalog = useEventStore((s) => s.invalidateCatalog);

  const [event, setEvent] = useState(initialEvent);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [myRegistration, setMyRegistration] = useState(null);
  const [loading, setLoading] = useState(!initialEvent);
  const [isRegistering, setIsRegistering] = useState(false);
  const [ticketQty, setTicketQty] = useState(1);
  const [error, setError] = useState('');

  const isSaved = hasHydrated && savedEventIds.includes(Number(event?.event_id));

  const soldTickets = Number(event?.tickets_sold ?? event?.registrations_count ?? 0);
  const totalQuota = Number(event?.quota ?? 0);
  const remainingQuota = Math.max(0, totalQuota - soldTickets);
  const maxQty = Math.min(10, Math.max(1, remainingQuota));

  const unitPrice = Number(event?.effective_price ?? event?.price ?? 0);
  const totalPrice = unitPrice * ticketQty;
  const canPurchase = event?.can_purchase !== false;
  const isSaleUpcoming = event?.sale_status === 'upcoming';

  const fetchEventData = useCallback(async () => {
    try {
      const eventRes = await api.get(`/events/${eventSlug}`);
      const evData = eventRes.data.data || eventRes.data;
      setEvent(evData);

      if (user?.user_id && role === 'participant' && evData?.event_id) {
        const regRes = await api.get('/registrations');
        const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];
        const activeReg = regList.find(
          (r) =>
            Number(r.event_id) === Number(evData.event_id) &&
            Number(r.user_id) === Number(user.user_id) &&
            ['pending', 'pending_payment', 'approved', 'paid'].includes(r.status?.toLowerCase())
        );
        setMyRegistration(activeReg || null);
      }
    } catch (err) {
      if (!initialEvent) {
        setError('Acara tidak ditemukan atau gagal dimuat dari server.');
      }
    } finally {
      setLoading(false);
    }
  }, [eventSlug, user, role, initialEvent]);

  useEffect(() => {
    if (eventSlug) fetchEventData();
  }, [eventSlug, fetchEventData]);

  const handleRegister = async () => {
    if (!user?.user_id || !event?.event_id) return;
    setIsRegistering(true);

    try {
      const res = await api.post('/registrations', {
        event_id: Number(event.event_id),
        quantity: ticketQty,
      });
      invalidateCatalog();

      const { is_free, snap_token, order_id, registration } = res.data;
      setMyRegistration(registration || null);

      // 1. Jika acara gratis: langsung lunas & tiket QR terbit
      if (is_free) {
        showToast('Pendaftaran berhasil! Tiket QR Code Anda sudah terbit.', 'success');
        await fetchEventData();
        router.push('/participant/tickets');
        return;
      }

      // 2. Jika acara berbayar: buka popup Midtrans Snap
      if (snap_token) {
        const snap = await loadMidtransSnap();

        snap.pay(snap_token, {
          onSuccess: async (result) => {
            try {
              await api.post(`/payments/${order_id}/sync`, {
                snap_result: result,
              });
              invalidateCatalog();
              showToast('Pembayaran berhasil! Tiket QR Code Anda telah terbit.', 'success');
              router.push('/participant/tickets');
            } catch (syncErr) {
              const msg =
                syncErr.response?.data?.message ||
                'Pembayaran diproses. Klik Cek Status di halaman Pendaftaran Saya.';
              showToast(msg, 'info');
              router.push('/participant/registrations');
            }
          },
          onPending: async () => {
            try {
              await api.post(`/payments/${order_id}/sync`);
            } catch {}
            showToast(
              'Menunggu pembayaran selesai. Anda bisa melanjutkannya di menu Pendaftaran Saya.',
              'info'
            );
            router.push('/participant/registrations');
          },
          onError: () => {
            showToast('Pembayaran gagal diproses oleh Midtrans.', 'error');
          },
          onClose: () => {
            showToast(
              'Jendela pembayaran ditutup. Anda dapat membayar ulang dari menu Pendaftaran Saya.',
              'info'
            );
            fetchEventData();
          },
        });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memproses pendaftaran acara.';
      showToast(msg, 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500 animate-pulse font-medium">
        Memuat detail acara...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <p className="text-red-600 font-medium">{error || 'Acara tidak ditemukan.'}</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#050807] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog</span>
        </Link>
      </div>
    );
  }

  const gallery =
    Array.isArray(event.images_url) && event.images_url.length > 0
      ? event.images_url
      : event.poster_url
      ? [event.poster_url]
      : [];

  const activeImage = gallery[activeImageIdx] || gallery[0] || null;
  const registered = soldTickets || 0;
  const quota = Number(event.quota) || 0;
  const sisaKuota = Math.max(0, quota - registered);
  const isFull = quota > 0 && sisaKuota <= 0;
  const fillPercent = quota > 0 ? Math.min(100, Math.round((registered / quota) * 100)) : 0;
  const displayPrice = event.effective_price ?? event.price ?? 0;

  return (
    <article className="max-w-6xl mx-auto">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Acara</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)] grid grid-cols-1 md:grid-cols-12">
        {/* Kolom Kiri (5/12): Galeri Multi-Image Poster A4 */}
        <div className="md:col-span-5 bg-[#F4F7F5] border-b md:border-b-0 md:border-r border-slate-200/80 p-6 sm:p-8 flex flex-col items-center justify-start gap-4">
          <div className="w-full max-w-[360px] aspect-[210/297] rounded-2xl overflow-hidden border border-slate-200/90 bg-gradient-to-br from-[#0B1710] via-[#102217] to-[#050807] flex items-center justify-center shadow-lg shadow-black/10">
            {activeImage ? (
              <img
                src={activeImage}
                alt={`Poster ${event.title}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6">
                <span className="text-xs font-semibold text-[#A3E635] uppercase tracking-wider block">
                  Belum Ada Poster A4
                </span>
                <span className="text-[10px] text-slate-500 mt-1 block">INDVIA Event</span>
              </div>
            )}
          </div>

          {/* Thumbnail Switcher jika gambar lebih dari 1 */}
          {gallery.length > 1 && (
            <div className="w-full max-w-[360px] grid grid-cols-4 gap-2.5">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[210/297] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImageIdx === idx
                      ? 'border-[#16A34A] ring-2 ring-[#22C55E]/30 shadow-md'
                      : 'border-slate-200 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${event.title} - foto ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Kolom Kanan (7/12): Header Obsidian + Konten Putih & Aksi */}
        <div className="md:col-span-7 flex flex-col justify-between bg-white">
          <header className="relative p-6 sm:p-8 bg-[#050807] text-white overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#22C55E]/20 blur-[100px]" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white">
                    <Tag className="w-3 h-3" />
                    {event.category?.category_name || `Kategori #${event.category_id}`}
                  </span>
                  <span className="px-3 py-1 text-[11px] font-semibold rounded-full bg-white/10 text-slate-200 border border-white/10 capitalize">
                    {event.status || 'draft'}
                  </span>
                  <span
                    className={`px-3 py-1 text-[11px] font-semibold rounded-full ${
                      isFull
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : 'bg-[#22C55E]/15 text-[#A3E635] border border-[#22C55E]/35'
                    }`}
                  >
                    {isFull ? 'Kuota Penuh' : `Tersedia ${remainingQuota} Kursi`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const savedNow = toggleSaveEvent(event.event_id);
                    showToast(
                      savedNow
                        ? 'Acara ditambahkan ke daftar simpanan.'
                        : 'Acara dihapus dari daftar simpanan.',
                      'info'
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    isSaved
                      ? 'bg-[#15803D] text-white border-[#A3E635]/50 shadow-md'
                      : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#A3E635] text-[#A3E635]' : ''}`}
                  />
                  <span>{isSaved ? 'Tersimpan' : 'Simpan Acara'}</span>
                </button>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                {event.title}
              </h1>

              <div className="mt-5 inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                <Banknote className="w-4 h-4 text-[#A3E635]" />
                <span className="font-display text-lg font-bold text-[#A3E635]">
                  {formatRupiah(displayPrice)}
                </span>
                {event.active_presale && (
                  <span className="ml-1 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#A3E635] text-[#050807]">
                    {event.active_presale.name}
                  </span>
                )}
              </div>
            </div>
          </header>

          <div className="p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Deskripsi Acara */}
              {event.description && (
                <div className="p-5 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    <FileText className="w-3.5 h-3.5 text-[#16A34A]" />
                    <span>Deskripsi Acara</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {event.description}
                  </p>
                </div>
              )}

              {/* Jadwal & Harga Presale Khusus Kategori Musik */}
              {Array.isArray(event.presales) && event.presales.length > 0 && (
                <div className="p-5 rounded-2xl bg-[#F4F7F5] border border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] uppercase tracking-wider">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Jadwal Harga Presale</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {event.active_presale
                        ? `Aktif: ${event.active_presale.name}`
                        : isSaleUpcoming
                        ? 'Belum Dibuka'
                        : !canPurchase
                        ? 'Penjualan Ditutup'
                        : 'Harga Reguler / OTS'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {event.presales.map((tier) => {
                      const isActive = tier.status === 'active';
                      const isEnded = tier.status === 'ended';

                      return (
                        <div
                          key={tier.presale_id}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                            isActive
                              ? 'bg-emerald-50 border-[#22C55E] shadow-xs'
                              : isEnded
                              ? 'bg-white/60 border-slate-200 opacity-60'
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-display text-sm font-bold ${
                                  isEnded ? 'line-through text-slate-400' : 'text-slate-900'
                                }`}
                              >
                                {tier.name}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                                  isActive
                                    ? 'bg-[#15803D] text-white'
                                    : isEnded
                                    ? 'bg-slate-200 text-slate-500'
                                    : 'bg-lime-100 text-[#3F6212]'
                                }`}
                              >
                                {isActive ? 'Sedang Aktif' : isEnded ? 'Berakhir' : 'Akan Datang'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {tier.starts_at} s/d {tier.ends_at}
                            </p>
                          </div>

                          <div
                            className={`font-display text-sm font-bold ${
                              isActive ? 'text-[#15803D]' : 'text-slate-700'
                            }`}
                          >
                            {formatRupiah(tier.price)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Info Jadwal, Organizer, Kuota */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2 p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                    <Calendar className="w-4 h-4 text-[#16A34A]" />
                    <span>Jadwal Pelaksanaan</span>
                  </div>
                  <time
                    dateTime={event.event_datetime}
                    className="text-sm font-bold text-slate-900"
                  >
                    {event.event_datetime}
                  </time>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                    <User className="w-4 h-4 text-[#16A34A]" />
                    <span>Penyelenggara</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {event.organizer?.name || `Organizer #${event.organizer_id}`}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1">
                    <Users className="w-4 h-4 text-[#16A34A]" />
                    <span>Kapasitas Kuota</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {registered} / {quota} Peserta ({fillPercent}%)
                  </div>
                </div>
              </div>

              {/* Progress Bar Kuota */}
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-500 mb-2">
                  <span>Keterisian Kuota</span>
                  <span className="font-bold text-slate-800">{fillPercent}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isFull
                        ? 'bg-red-500'
                        : 'bg-gradient-to-r from-[#84CC16] via-[#22C55E] to-[#15803D]'
                    }`}
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Area Aksi Pendaftaran */}
            <div className="pt-5 border-t border-slate-200/80">
              {!user ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4 p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                  <p className="text-sm text-slate-600 flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#16A34A] shrink-0" />
                    <span>Silakan login sebagai Participant untuk mendaftar acara ini.</span>
                  </p>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-1.5 px-6 py-3 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-sm font-semibold rounded-full shadow-lg shadow-[#16A34A]/25 shrink-0 transition-all"
                  >
                    <span>Login untuk Daftar</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : role === 'participant' ? (
                myRegistration ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4 p-4 rounded-2xl bg-emerald-50 border border-[#22C55E]/40">
                    <div className="flex items-center gap-2.5 text-sm text-[#14532D]">
                      <CheckCircle className="w-5 h-5 text-[#16A34A] shrink-0" />
                      <span>
                        Anda sudah terdaftar di acara ini (Status:{' '}
                        <strong className="uppercase">{myRegistration.status}</strong>).
                      </span>
                    </div>
                    <Link
                      href="/participant/registrations"
                      className="px-5 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold rounded-full text-center shrink-0 transition-colors"
                    >
                      Lihat Pendaftaran
                    </Link>
                  </div>
                ) : !canPurchase ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm space-y-1 text-center">
                    <div className="font-bold">
                      {isSaleUpcoming ? 'Penjualan Tiket Belum Dibuka' : 'Pendaftaran Ditutup'}
                    </div>
                    <p className="text-xs text-amber-700">
                      {event.sale_message || 'Pembelian tiket saat ini belum tersedia.'}
                    </p>
                  </div>
                ) : remainingQuota <= 0 ? (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold text-center">
                    Kuota Tiket Sudah Habis
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Pemilih Jumlah Tiket (Multi-Ticket Stepper) */}
                    <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-slate-800">Jumlah Tiket</div>
                        <div className="text-[11px] text-slate-500">
                          Maks. {maxQty} tiket per transaksi &bull; Sisa kuota: {remainingQuota}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setTicketQty((q) => Math.max(1, q - 1))}
                          disabled={ticketQty <= 1 || isRegistering}
                          className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-300 disabled:opacity-40 text-slate-900 font-bold text-base cursor-pointer transition-colors"
                        >
                          -
                        </button>
                        <span className="font-display w-8 text-center font-bold text-slate-900 text-base">
                          {ticketQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTicketQty((q) => Math.min(maxQty, q + 1))}
                          disabled={ticketQty >= maxQty || isRegistering}
                          className="w-9 h-9 rounded-full bg-[#050807] hover:bg-[#15803D] disabled:opacity-40 text-white font-bold text-base cursor-pointer transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Ringkasan Kalkulasi Harga */}
                    <div className="px-4 py-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">
                        Total ({ticketQty} &times; {formatRupiah(unitPrice)})
                      </span>
                      <span className="font-display text-base font-bold text-[#15803D]">
                        {formatRupiah(totalPrice)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isRegistering}
                      onClick={handleRegister}
                      className="w-full py-3.5 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white font-bold text-sm rounded-full shadow-lg shadow-[#16A34A]/30 transition-all cursor-pointer"
                    >
                      {isRegistering
                        ? 'Memproses...'
                        : totalPrice > 0
                        ? `Daftar & Bayar ${ticketQty} Tiket (${formatRupiah(totalPrice)})`
                        : `Daftar Gratis (${ticketQty} Tiket)`}
                    </button>
                  </div>
                )
              ) : (
                <p className="text-sm text-slate-600 p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200">
                  Anda masuk sebagai <strong className="text-slate-900 uppercase">{role}</strong>. Pendaftaran acara hanya tersedia untuk akun Participant.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}