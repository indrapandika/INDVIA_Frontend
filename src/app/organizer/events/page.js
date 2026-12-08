'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useEventStore } from '@/store/useEventStore';
import { Plus, Users, Trash2, Calendar, Edit3, ShieldCheck, CalendarRange } from 'lucide-react';

const statusBadgeMap = {
  published: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  ongoing: 'bg-lime-100 text-[#3F6212] border-lime-300',
  draft: 'bg-slate-100 text-slate-600 border-slate-200',
  completed: 'bg-sky-50 text-sky-700 border-sky-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

export default function OrganizerEventsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const invalidateCatalog = useEventStore((s) => s.invalidateCatalog);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get('/events?manage=1');
      const data = res.data.data || res.data;
      const list = Array.isArray(data) ? data : [];

      const myEvents = user?.user_id
        ? list.filter((ev) => Number(ev.organizer_id) === Number(user.user_id))
        : list;

      setEvents(myEvents);
    } catch (error) {
      showToast('Gagal memuat daftar acara dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (user) fetchEvents();
  }, [user, fetchEvents]);

  const handleDelete = async (eventId) => {
    if (!window.confirm('Yakin ingin menghapus acara ini secara permanen?')) return;

    try {
      await api.delete(`/events/${eventId}`);
      invalidateCatalog();
      showToast('Acara berhasil dihapus.', 'success');
      fetchEvents();
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          'Gagal menghapus acara. Pastikan tidak ada pendaftar yang masih terikat.',
        'error'
      );
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
              Organizer Workspace
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Acara Saya
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Kelola jadwal acara, kuota peserta, petugas checker, dan verifikasi pendaftaran.
            </p>
          </div>

          <Link
            href="/organizer/events/create"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 text-white text-xs sm:text-sm font-semibold rounded-full shadow-lg shadow-[#16A34A]/25 transition-all shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Acara Baru</span>
          </Link>
        </div>

        {loading ? (
          <div className="text-slate-500 py-16 text-center animate-pulse font-medium">
            Memuat daftar acara...
          </div>
        ) : events.length === 0 ? (
          <div className="bg-[#F4F7F5] border border-slate-200/80 rounded-3xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#16A34A] mx-auto shadow-xs">
              <CalendarRange className="w-6 h-6" />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-slate-900">
                Anda belum memiliki acara
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Klik tombol <strong>Buat Acara Baru</strong> untuk mempublikasikan acara pertama Anda.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => {
              const statusKey = (event.status || 'draft').toLowerCase();
              const statusCls =
                statusBadgeMap[statusKey] || 'bg-slate-100 text-slate-600 border-slate-200';
              const soldCount = Number(event.tickets_sold ?? event.registrations_count ?? 0);

              return (
                <div
                  key={event.event_id}
                  className="bg-white border border-slate-200/90 hover:border-[#22C55E]/55 rounded-[24px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs hover:shadow-[0_16px_40px_-15px_rgba(21,128,61,0.12)] transition-all"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    {/* Thumbnail Poster A4 Dipertahankan */}
                    <div className="w-16 aspect-[210/297] rounded-xl overflow-hidden bg-gradient-to-br from-[#0B1710] to-[#050807] border border-slate-200 shrink-0 hidden sm:flex items-center justify-center shadow-xs">
                      {event.poster_url ? (
                        <img
                          src={event.poster_url}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[9px] font-bold text-[#A3E635] uppercase text-center px-1">
                          A4
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white">
                          {event.category?.category_name || `Kategori #${event.category_id}`}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full border capitalize ${statusCls}`}
                        >
                          {event.status || 'draft'}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                        {event.title}
                      </h2>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#16A34A]" />
                          {event.event_datetime}
                        </span>
                        <span className="flex items-center gap-1.5 font-medium text-slate-700">
                          <Users className="w-3.5 h-3.5 text-[#16A34A]" />
                          Terisi: {soldCount} / {event.quota}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/organizer/events/${event.event_id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-[#15803D] text-[#15803D] hover:text-white border border-emerald-200 hover:border-[#15803D] text-xs font-semibold rounded-full transition-colors"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Kelola Pendaftar</span>
                    </Link>

                    <Link
                      href={`/organizer/events/${event.event_id}/edit`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F4F7F5] hover:bg-slate-200/80 text-slate-700 border border-slate-200 text-xs font-semibold rounded-full transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>

                    <Link
                      href={`/organizer/events/${event.event_id}/checkers`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#050807] hover:bg-[#15803D] text-[#A3E635] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Checker</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(event.event_id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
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