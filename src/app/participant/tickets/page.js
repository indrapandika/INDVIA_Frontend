'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  Ticket,
  Calendar,
  Copy,
  CheckCircle2,
  Clock,
  CreditCard,
  ArrowUpRight,
} from 'lucide-react';

export default function ParticipantTicketsPage() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [ticketRes, regRes] = await Promise.all([
        api.get('/tickets'),
        api.get('/registrations'),
      ]);

      const ticketList = Array.isArray(ticketRes.data) ? ticketRes.data : ticketRes.data.data || [];
      const regList = Array.isArray(regRes.data) ? regRes.data : regRes.data.data || [];

      setTickets(ticketList);
      setPendingPayments(
        regList.filter((r) => (r.status || '').toLowerCase() === 'pending_payment')
      );
    } catch {
      showToast('Gagal memuat daftar tiket Anda.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToast('Kode tiket berhasil disalin!', 'info');
  };

  return (
    <ProtectedRoute allowedRoles={['participant']}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
              E-Ticket Pass
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Tiket Digital Saya
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Tunjukkan QR Code di bawah ini kepada petugas Checker di pintu masuk acara.
            </p>
          </div>

          <Link
            href="/participant/registrations"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 hover:border-[#22C55E] text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors self-start sm:self-auto"
          >
            <span>Lihat Riwayat Pendaftaran</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingPayments.length > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-amber-900">
              <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <span>
                Anda memiliki <strong>{pendingPayments.length} pendaftaran</strong> yang menunggu penyelesaian pembayaran Midtrans.
              </span>
            </div>
            <Link
              href="/participant/registrations"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-full text-center shrink-0 transition-colors"
            >
              Selesaikan Pembayaran
            </Link>
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-slate-500 animate-pulse font-medium">
            Memuat tiket Anda...
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[#F4F7F5] border border-slate-200/80 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#16A34A] mx-auto shadow-xs">
              <Ticket className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-slate-900">
                Belum ada tiket QR aktif
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Tiket otomatis terbit begitu pendaftaran gratis selesai atau pembayaran Midtrans terkonfirmasi lunas.
              </p>
            </div>
            <Link
              href="/participant/registrations"
              className="inline-flex items-center gap-1.5 px-6 py-3 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-sm font-semibold rounded-full shadow-lg shadow-[#16A34A]/25 transition-all"
            >
              <span>Cek Status Pendaftaran</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {tickets.map((ticket) => {
              const reg = ticket.registration;
              const ev = reg?.event;
              const isCheckedIn = Boolean(ticket.attendance);

              return (
                <div
                  key={ticket.ticket_id}
                  className="bg-white border border-slate-200/90 rounded-[28px] overflow-hidden shadow-[0_20px_50px_-20px_rgba(15,23,42,0.14)] flex flex-col justify-between"
                >
                  {/* Header Tiket Obsidian INDVIA */}
                  <div className="relative p-6 bg-[#050807] text-white overflow-hidden space-y-3">
                    <div className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full bg-[#22C55E]/25 blur-[70px]" />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white">
                        {ev?.category?.category_name || 'E-Ticket'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold rounded-full border ${
                          isCheckedIn
                            ? 'bg-sky-500/20 text-sky-300 border-sky-400/35'
                            : 'bg-[#22C55E]/15 text-[#A3E635] border-[#22C55E]/40'
                        }`}
                      >
                        {isCheckedIn ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Checked In</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3.5 h-3.5" />
                            <span>Tiket Aktif</span>
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="relative z-10 font-display text-xl font-bold text-white leading-snug">
                      {ev?.title || `Acara #${reg?.event_id}`}
                    </h2>

                    <div className="relative z-10 text-xs text-slate-300 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#A3E635] shrink-0" />
                      <span>{ev?.event_datetime || '-'}</span>
                    </div>
                  </div>

                  {/* Garis Perforasi Tiket */}
                  <div className="relative flex items-center bg-white">
                    <div className="w-4 h-8 bg-[#F4F7F5] border-y border-r border-slate-200 rounded-r-full -ml-px" />
                    <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
                    <div className="w-4 h-8 bg-[#F4F7F5] border-y border-l border-slate-200 rounded-l-full -mr-px" />
                  </div>

                  {/* Bagian QR Code */}
                  <div className="p-6 pt-3 flex flex-col items-center text-center space-y-4">
                    <div className="p-4 bg-white rounded-2xl border-2 border-[#F4F7F5] shadow-md">
                      <QRCodeSVG value={ticket.ticket_code} size={172} level="M" />
                    </div>

                    <div className="w-full space-y-1.5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        Kode Tiket
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <code className="px-3.5 py-2 rounded-full bg-[#F4F7F5] border border-slate-200 text-[#15803D] font-mono text-xs font-bold">
                          {ticket.ticket_code}
                        </code>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(ticket.ticket_code)}
                          className="w-9 h-9 rounded-full bg-[#050807] hover:bg-[#15803D] text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Salin kode tiket"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="w-full pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Peserta:{' '}
                        <strong className="text-slate-900">{reg?.user?.name || '-'}</strong>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#15803D] font-semibold">
                        {reg?.transaction?.presale_name || 'Reguler'}
                      </span>
                    </div>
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