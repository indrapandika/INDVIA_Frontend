'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { QrCode, CheckCircle2, AlertTriangle, ScanLine } from 'lucide-react';

export default function CheckerScanPage() {
  const { showToast } = useToast();

  const [ongoingEvents, setOngoingEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [ticketCode, setTicketCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null); // { success, message, data }
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get('/organizer/reports');
        const list = res.data?.data || res.data || [];
        const active = Array.isArray(list)
          ? list.filter((ev) => (ev.status || '').toLowerCase() === 'ongoing')
          : [];
        setOngoingEvents(active);
        if (active.length === 1) {
          setSelectedEventId(String(active[0].event_id));
        }
      } catch {
        // Abaikan jika gagal memuat filter acara; checker tetap bisa scan kode langsung
      }
    };

    fetchEvents();
  }, []);

  const handleScanSubmit = async (e) => {
    e.preventDefault();
    const code = ticketCode.trim().toUpperCase();
    if (!code) return;

    setScanning(true);
    setLastResult(null);

    try {
      const payload = { ticket_code: code };
      if (selectedEventId) payload.event_id = Number(selectedEventId);

      const res = await api.post('/checker/scan', payload);
      const resultObj = {
        success: true,
        message: res.data?.message || 'Check-in berhasil!',
        data: res.data?.data || null,
        time: new Date().toLocaleTimeString('id-ID'),
      };

      setLastResult(resultObj);
      setHistory((prev) => [resultObj, ...prev.slice(0, 9)]);
      setTicketCode('');
      showToast(resultObj.message, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Tiket tidak valid atau gagal check-in.';
      setLastResult({
        success: false,
        message: msg,
        data: null,
        time: new Date().toLocaleTimeString('id-ID'),
      });
      showToast(msg, 'error');
    } finally {
      setScanning(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
            Gerbang Masuk Acara
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Checker &amp; Validasi E-Ticket
          </h1>
          <p className="text-slate-500 text-sm mt-1 mb-6">
            Pemindaian hanya berlaku untuk acara dengan status <strong>Ongoing</strong>.
          </p>

          <form onSubmit={handleScanSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Filter Acara Ongoing (Opsional)
              </label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E]"
              >
                <option value="">-- Semua Acara Ongoing --</option>
                {ongoingEvents.map((ev) => (
                  <option key={ev.event_id} value={ev.event_id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Kode Tiket (Hasil Scan QR / Input Manual)
              </label>
              <div className="relative">
                <QrCode className="w-5 h-5 text-slate-400 absolute left-4 top-3" />
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Contoh: IND-8X92KLPQ10"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-[#F4F7F5] border border-slate-200 rounded-2xl font-mono text-slate-900 uppercase text-sm focus:outline-none focus:bg-white focus:border-[#22C55E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={scanning}
              className="w-full py-3.5 rounded-full bg-[#050807] hover:bg-[#15803D] disabled:opacity-50 text-[#A3E635] hover:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ScanLine className="w-4 h-4" />
              <span>{scanning ? 'Memvalidasi Tiket...' : 'Validasi & Check-in Peserta'}</span>
            </button>
          </form>

          {/* Hasil Validasi Terakhir */}
          {lastResult && (
            <div
              className={`mt-6 p-4 rounded-2xl border flex items-start gap-3 ${
                lastResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {lastResult.success ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="text-sm">
                <p className="font-bold">{lastResult.message}</p>
                {lastResult.data && (
                  <p className="text-xs mt-1 text-emerald-800">
                    Acara: <strong>{lastResult.data.event?.title}</strong> • Peserta:{' '}
                    <strong>{lastResult.data.user?.name}</strong> ({lastResult.data.quantity} tiket)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Riwayat Scan Sesi Ini */}
          {history.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Riwayat Check-in Berhasil (Sesi Ini)
              </h2>
              <div className="space-y-2">
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2.5 rounded-xl bg-[#F4F7F5] flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900">
                        {item.data?.ticket_code}
                      </span>{' '}
                      — <span className="text-slate-700">{item.data?.user?.name}</span> (
                      {item.data?.quantity} tiket)
                    </div>
                    <span className="text-slate-500">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}