'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { ArrowLeft, UserPlus, Trash2, ShieldCheck, Mail, User, KeyRound } from 'lucide-react';

export default function EventCheckersPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [eventInfo, setEventInfo] = useState(null);
  const [checkers, setCheckers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const fetchCheckers = useCallback(async () => {
    try {
      const res = await api.get(`/events/${id}/checkers`);
      setEventInfo(res.data.event);
      setCheckers(res.data.checkers || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal memuat daftar checker acara.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id) fetchCheckers();
  }, [id, fetchCheckers]);

  const handleAddChecker = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await api.post(`/events/${id}/checkers`, formData);
      showToast(res.data.message || 'Checker berhasil ditambahkan!', 'success');
      setFormData({ name: '', email: '', password: '' });
      fetchCheckers();
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal menambahkan checker.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveChecker = async (checker) => {
    if (!confirm(`Cabut penugasan "${checker.name}" dari acara ini?`)) return;

    try {
      await api.delete(`/events/${id}/checkers/${checker.user_id}`);
      showToast('Penugasan checker berhasil dicabut.', 'success');
      fetchCheckers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mencabut checker.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/organizer/events"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Acara</span>
        </Link>

        <div className="bg-white border border-slate-200/90 rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.1)]">
          {/* Header Obsidian */}
          <div className="relative p-6 sm:p-8 bg-[#050807] text-white overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-12 w-64 h-64 rounded-full bg-[#22C55E]/20 blur-[90px]" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/35 text-[#A3E635] text-[11px] font-bold uppercase tracking-wider mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                Kelola Petugas Checker
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {eventInfo?.title || `Acara #${id}`}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Checker hanya dapat memindai QR tiket dan melihat jumlah kehadiran acara ini tanpa hak edit.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Form Tambah / Tugaskan Checker */}
            <form
              onSubmit={handleAddChecker}
              className="p-5 sm:p-6 rounded-2xl bg-[#F4F7F5] border border-slate-200/80 space-y-4"
            >
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Tambah atau Tugaskan Checker
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isi Nama, Email, &amp; Password untuk membuat akun Checker baru. Jika email Checker sudah ada, cukup masukkan Email saja.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email Checker *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="checker.gate1@indvia.id"
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Nama Petugas (Akun Baru)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Panitia Gate A"
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Password Awal (Akun Baru)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      minLength={6}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Minimal 6 karakter"
                      className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Memproses...' : 'Tugaskan Checker'}</span>
              </button>
            </form>

            {/* Daftar Checker Aktif */}
            <div className="space-y-3">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Daftar Checker Bertugas ({checkers.length})
              </h2>

              {loading ? (
                <p className="text-sm text-slate-500 animate-pulse py-4">
                  Memuat daftar checker...
                </p>
              ) : checkers.length === 0 ? (
                <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 bg-[#F4F7F5]/60 text-center text-sm text-slate-500">
                  Belum ada checker yang ditugaskan untuk acara ini.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {checkers.map((checker) => (
                    <div
                      key={checker.user_id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-emerald-50/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{checker.name}</div>
                          <div className="text-xs text-slate-500">{checker.email}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveChecker(checker)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Cabut Tugas</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}