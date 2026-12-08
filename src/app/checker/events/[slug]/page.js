'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  Users,
  Ticket,
  Clock,
  RefreshCw,
  QrCode,
  Calendar,
} from 'lucide-react';

export default function CheckerScanPage() {
  const { slug } = useParams();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState(null); // { status: 'success' | 'error', message, code }

  const scannerRef = useRef(null);
  const lastScannedCodeRef = useRef('');
  const processingLockRef = useRef(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get(`/checker/events/${slug}/stats`);
      setData(res.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memuat data kehadiran acara.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [slug, showToast]);

  useEffect(() => {
    if (slug) fetchStats();
  }, [slug, fetchStats]);

  // Matikan kamera otomatis saat keluar dari halaman
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const submitCheckIn = useCallback(
    async (rawCode) => {
      const code = (rawCode || '').trim();
      if (!code || !data?.event?.event_id || processingLockRef.current) return;

      processingLockRef.current = true;
      setIsProcessing(true);

      try {
        const res = await api.post('/attendances', {
          ticket_code: code,
          event_id: data.event.event_id,
        });

        const msg = res.data.message || 'Check-in berhasil!';
        setLastResult({ status: 'success', message: msg, code });
        showToast(msg, 'success');
        setManualCode('');
        await fetchStats();
      } catch (err) {
        const msg = err.response?.data?.message || 'Gagal memvalidasi tiket.';
        setLastResult({ status: 'error', message: msg, code });
        showToast(msg, 'error');
      } finally {
        setIsProcessing(false);
        setTimeout(() => {
          processingLockRef.current = false;
          lastScannedCodeRef.current = '';
        }, 2500);
      }
    },
    [data?.event?.event_id, fetchStats, showToast]
  );

  const startCameraScanner = async () => {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      setIsScanning(true);

      // Tunggu elemen DOM #qr-reader ter-render
      setTimeout(async () => {
        try {
          const qrInstance = new Html5Qrcode('qr-reader');
          scannerRef.current = qrInstance;

          await qrInstance.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 240, height: 240 } },
            (decodedText) => {
              if (decodedText && decodedText !== lastScannedCodeRef.current) {
                lastScannedCodeRef.current = decodedText;
                submitCheckIn(decodedText);
              }
            },
            () => {}
          );
        } catch (err) {
          setIsScanning(false);
          showToast(
            'Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan input manual.',
            'error'
          );
        }
      }, 150);
    } catch (err) {
      setIsScanning(false);
      showToast('Gagal memuat modul scanner kamera.', 'error');
    }
  };

  const stopCameraScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        // abaikan jika sudah berhenti
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    submitCheckIn(manualCode);
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['checker']}>
        <div className="py-20 text-center text-slate-500 animate-pulse font-medium">
          Memuat ruang kerja checker...
        </div>
      </ProtectedRoute>
    );
  }

  if (!data?.event) {
    return (
      <ProtectedRoute allowedRoles={['checker']}>
        <div className="max-w-xl mx-auto py-16 text-center space-y-4">
          <p className="text-red-600 font-medium">
            Acara tidak ditemukan atau Anda tidak memiliki akses checker.
          </p>
          <Link
            href="/checker/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#050807] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Tugas</span>
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  const { event, stats, recent_checkins: recentCheckins } = data;

  return (
    <ProtectedRoute allowedRoles={['checker']}>
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/checker/events"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Tugas</span>
          </Link>

          <button
            type="button"
            onClick={fetchStats}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Refresh Counter</span>
          </button>
        </div>

        {/* Header Info Event Obsidian INDVIA (Read-Only) */}
        <div className="relative bg-[#050807] text-white rounded-[28px] p-6 sm:p-8 overflow-hidden shadow-xl">
          <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#22C55E]/20 blur-[100px]" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[#22C55E]/15 text-[#A3E635] border border-[#22C55E]/35">
                Mode Checker (Read-Only)
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                {event.event_datetime}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {event.title}
            </h1>
          </div>
        </div>

        {/* Live Counter Statistik Kehadiran */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-[24px] bg-emerald-50 border border-[#22C55E]/40 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] mb-1.5">
              <Users className="w-4 h-4" />
              <span>Sudah Masuk (Checked In)</span>
            </div>
            <div className="font-display text-3xl font-bold text-[#14532D]">
              {stats.checked_in_count}
            </div>
            <p className="text-xs text-[#15803D]/80 font-medium mt-1">
              {stats.attendance_rate}% dari total tiket terbit
            </p>
          </div>

          <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
              <Ticket className="w-4 h-4 text-[#16A34A]" />
              <span>Total Tiket Terbit</span>
            </div>
            <div className="font-display text-3xl font-bold text-slate-900">
              {stats.total_tickets}
            </div>
            <p className="text-xs text-slate-500 mt-1">Kuota acara: {event.quota} kursi</p>
          </div>

          <div className="p-5 rounded-[24px] bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-1.5">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Belum Masuk</span>
            </div>
            <div className="font-display text-3xl font-bold text-slate-900">
              {stats.not_checked_in_count}
            </div>
            <p className="text-xs text-slate-500 mt-1">Menunggu pemindaian pintu masuk</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Scanner QR + Input Manual */}
          <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-[26px] p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </span>
                <span>Scan Tiket Peserta</span>
              </h2>
              {isScanning ? (
                <button
                  type="button"
                  onClick={stopCameraScanner}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-full transition-colors cursor-pointer"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>Matikan Kamera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-xs font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Aktifkan Kamera</span>
                </button>
              )}
            </div>

            {isScanning ? (
              <div className="rounded-2xl overflow-hidden border-2 border-[#22C55E] bg-[#050807] shadow-inner">
                <div id="qr-reader" className="w-full" />
              </div>
            ) : (
              <div className="h-44 rounded-2xl border-2 border-dashed border-slate-300 bg-[#F4F7F5] flex flex-col items-center justify-center text-center p-5">
                <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-[#16A34A] flex items-center justify-center mb-2.5 shadow-xs">
                  <Camera className="w-5 h-5" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                  Klik &quot;Aktifkan Kamera&quot; untuk memindai QR Code dari HP peserta, atau ketik kode tiket secara manual di bawah.
                </p>
              </div>
            )}

            {/* Input Manual Cadangan */}
            <form onSubmit={handleManualSubmit} className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Input Manual Kode Tiket
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Contoh: EVT-1-5-AB12CD"
                  className="flex-1 px-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-full text-slate-900 placeholder:text-slate-400 text-sm font-mono font-semibold focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                />
                <button
                  type="submit"
                  disabled={isProcessing || !manualCode.trim()}
                  className="px-5 py-2.5 bg-[#050807] hover:bg-[#15803D] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold rounded-full transition-colors cursor-pointer shrink-0"
                >
                  {isProcessing ? '...' : 'Validasi'}
                </button>
              </div>
            </form>

            {/* Hasil Scan Terakhir */}
            {lastResult && (
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 ${
                  lastResult.status === 'success'
                    ? 'bg-emerald-50 border-[#22C55E]/40 text-[#14532D]'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {lastResult.status === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-0.5">
                  <div className="font-mono font-bold">{lastResult.code}</div>
                  <div className="opacity-90">{lastResult.message}</div>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Daftar Peserta yang Sudah Masuk */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-[26px] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Riwayat Peserta Masuk ({recentCheckins.length})
              </h2>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] text-[11px] font-bold">
                Live Update
              </span>
            </div>

            {recentCheckins.length === 0 ? (
              <div className="py-14 text-center text-sm text-slate-500 border-2 border-dashed border-slate-200 bg-[#F4F7F5]/60 rounded-2xl">
                Belum ada peserta yang check-in untuk acara ini.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F7F5] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="p-3.5 font-bold">Peserta</th>
                      <th className="p-3.5 font-bold">Kode Tiket</th>
                      <th className="p-3.5 font-bold">Waktu Masuk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentCheckins.map((item) => (
                      <tr
                        key={item.attendance_id}
                        className="text-slate-700 hover:bg-emerald-50/35 transition-colors"
                      >
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900">{item.participant_name}</div>
                          <div className="text-[11px] text-slate-500">
                            {item.participant_email}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F4F7F5] border border-slate-200 font-mono font-bold text-[#15803D] text-[11px]">
                            {item.ticket_code}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-500 font-medium">{item.checked_in_at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}