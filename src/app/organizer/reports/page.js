'use client';

import { useState, useEffect, useMemo } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { BarChart3, Users, CheckCircle2, UserCheck, UserX, Percent } from 'lucide-react';

export default function OrganizerReportsPage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const [eventsRes, regsRes, attRes] = await Promise.all([
          api.get('/events'),
          api.get('/registrations'),
          api.get('/attendances'),
        ]);

        const allEvents = Array.isArray(eventsRes.data)
          ? eventsRes.data
          : eventsRes.data.data || [];
        const allRegs = Array.isArray(regsRes.data)
          ? regsRes.data
          : regsRes.data.data || [];
        const allAtts = Array.isArray(attRes.data)
          ? attRes.data
          : attRes.data.data || [];

        const scopedEvents =
          role === 'organizer' && user?.user_id
            ? allEvents.filter((ev) => Number(ev.organizer_id) === Number(user.user_id))
            : allEvents;

        setEvents(scopedEvents);
        setRegistrations(allRegs);
        setAttendances(allAtts);

        if (scopedEvents.length > 0) {
          setSelectedEventId(String(scopedEvents[0].event_id));
        }
      } catch (err) {
        showToast('Gagal memuat data laporan dari server.', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchReportData();
  }, [user, role, showToast]);

  const report = useMemo(() => {
    if (!selectedEventId) {
      return {
        total_registrations: 0,
        approved: 0,
        attended: 0,
        absent: 0,
        attendance_rate: 0,
      };
    }

    const eventIdNum = Number(selectedEventId);
    const eventRegs = registrations.filter((r) => Number(r.event_id) === eventIdNum);
    const approved = eventRegs.filter((r) =>
      ['approved', 'paid'].includes((r.status || '').toLowerCase())
    ).length;

    const eventAtts = attendances.filter(
      (a) => Number(a.ticket?.registration?.event_id) === eventIdNum
    );
    const attended = eventAtts.length;
    const absent = Math.max(0, approved - attended);
    const attendance_rate =
      approved > 0 ? Number(((attended / approved) * 100).toFixed(1)) : 0;

    return {
      total_registrations: eventRegs.length,
      approved,
      attended,
      absent,
      attendance_rate,
    };
  }, [selectedEventId, registrations, attendances]);

  const statCards = [
    {
      label: 'Total Pendaftar',
      value: report.total_registrations,
      icon: Users,
      color: 'text-[#15803D] bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Disetujui / Lunas',
      value: report.approved,
      icon: CheckCircle2,
      color: 'text-[#3F6212] bg-lime-100 border-lime-200',
    },
    {
      label: 'Peserta Hadir',
      value: report.attended,
      icon: UserCheck,
      color: 'text-sky-700 bg-sky-50 border-sky-200',
    },
    {
      label: 'Belum / Tidak Hadir',
      value: report.absent,
      icon: UserX,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-[#050807] text-[#A3E635] shadow-md shrink-0">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-block px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
                Analitik Kehadiran
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Laporan &amp; Statistik Acara
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Evaluasi jumlah pendaftar dan tingkat kehadiran peserta secara real-time.
              </p>
            </div>
          </div>

          {events.length > 0 && (
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="px-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-full text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#22C55E] cursor-pointer"
            >
              {events.map((ev) => (
                <option key={ev.event_id} value={ev.event_id}>
                  {ev.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 animate-pulse font-medium">
            Menghitung laporan...
          </div>
        ) : events.length === 0 ? (
          <div className="bg-[#F4F7F5] border border-slate-200/80 rounded-3xl p-12 text-center text-slate-500">
            Belum ada acara yang dapat ditampilkan laporannya.
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="bg-white border border-slate-200/90 rounded-[24px] p-5 flex items-center gap-4 shadow-xs"
                  >
                    <div className={`p-3 rounded-2xl border ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-500">{card.label}</div>
                      <div className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                        {card.value}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Kartu Tingkat Kehadiran Obsidian INDVIA */}
            <div className="relative bg-[#050807] text-white rounded-[28px] p-6 sm:p-8 overflow-hidden shadow-xl">
              <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-[#22C55E]/20 blur-[90px]" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5 font-display text-lg font-bold text-white">
                    <span className="w-9 h-9 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center text-[#A3E635]">
                      <Percent className="w-4 h-4" />
                    </span>
                    <span>Tingkat Kehadiran Peserta</span>
                  </div>
                  <span className="font-display text-3xl font-bold bg-gradient-to-r from-[#A3E635] to-[#22C55E] bg-clip-text text-transparent">
                    {report.attendance_rate}%
                  </span>
                </div>

                <div className="w-full h-3.5 bg-white/10 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full bg-gradient-to-r from-[#A3E635] via-[#22C55E] to-[#16A34A] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, report.attendance_rate)}%` }}
                  />
                </div>

                <p className="text-xs text-slate-400">
                  <strong className="text-white">{report.attended}</strong> peserta hadir dari{' '}
                  <strong className="text-white">{report.approved}</strong> peserta yang disetujui.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}