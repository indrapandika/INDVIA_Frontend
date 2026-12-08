'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { QrCode, Calendar, Users, ArrowRight } from 'lucide-react';

export default function CheckerEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedEvents = async () => {
      try {
        const res = await api.get('/checker/events');
        setEvents(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        showToast('Gagal memuat daftar acara yang ditugaskan.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedEvents();
  }, [showToast]);

  return (
    <ProtectedRoute allowedRoles={['checker']}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-start gap-3.5 pb-6 border-b border-slate-100">
          <div className="p-3 rounded-2xl bg-[#050807] text-[#A3E635] shadow-md shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-block px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
              Checker Workspace
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Dashboard Petugas Checker
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Pilih acara di bawah ini untuk memindai QR Code tiket peserta dan memantau jumlah kehadiran secara langsung.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 animate-pulse font-medium">
            Memuat daftar penugasan acara...
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[#F4F7F5] border border-slate-200/80 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#16A34A] mx-auto shadow-xs">
              <QrCode className="w-6 h-6" />
            </div>
            <p className="font-display text-lg font-bold text-slate-900">
              Belum ada acara yang ditugaskan
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Hubungi Organizer acara untuk menugaskan email akun Anda ke daftar Checker acara.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((ev) => {
              const rate =
                ev.total_tickets > 0
                  ? Math.round((ev.checked_in_count / ev.total_tickets) * 100)
                  : 0;

              return (
                <div
                  key={ev.event_id}
                  className="bg-white border border-slate-200/90 hover:border-[#22C55E]/60 rounded-[26px] p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-[0_18px_45px_-18px_rgba(21,128,61,0.16)] transition-all"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white">
                        {ev.category_name || 'Acara'}
                      </span>
                      <span className="px-3 py-1 text-[11px] font-semibold rounded-full bg-[#F4F7F5] text-slate-600 border border-slate-200 capitalize">
                        {ev.status}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-slate-900 leading-snug">
                      {ev.title}
                    </h2>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-4 h-4 text-[#16A34A] shrink-0" />
                      <span>{ev.event_datetime}</span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-medium flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#16A34A]" />
                          Peserta Masuk
                        </span>
                        <span className="font-display font-bold text-slate-900">
                          {ev.checked_in_count} / {ev.total_tickets} Tiket ({rate}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#84CC16] via-[#22C55E] to-[#15803D] rounded-full transition-all duration-500"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/checker/events/${ev.slug}`}
                    className="w-full py-3 px-4 bg-[#050807] hover:bg-gradient-to-r hover:from-[#65A30D] hover:via-[#16A34A] hover:to-[#15803D] text-white text-xs sm:text-sm font-semibold rounded-full flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <QrCode className="w-4 h-4 text-[#A3E635]" />
                    <span>Buka Scanner &amp; Live Counter</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}