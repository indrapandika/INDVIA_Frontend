'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Ticket,
  CalendarRange,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role_id: '3',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await register({
        ...formData,
        role_id: Number(formData.role_id),
      });
      showToast('Akun berhasil dibuat! Silakan login.', 'success');
      router.push('/login');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Registrasi gagal. Periksa kembali data Anda.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 lg:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 bg-white border border-slate-200/90 rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)]">
        {/* Kolom Kiri (3 Bagian): Form Registrasi */}
        <div className="lg:col-span-3 p-8 sm:p-10">
          <div className="mb-6">
            <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
              Registrasi Akun
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-1.5">
              Buat Akun Baru
            </h1>
            <p className="text-slate-500 text-sm">
              Pilih peran Anda dan mulai menjelajahi atau menyelenggarakan acara bersama INDVIA.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Kartu Pilihan Role Interaktif */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Daftar Sebagai
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role_id: '3' })}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    formData.role_id === '3'
                      ? 'bg-emerald-50 border-[#16A34A] text-slate-900 shadow-sm ring-2 ring-[#22C55E]/20'
                      : 'bg-[#F4F7F5] border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Ticket
                      className={`w-4 h-4 ${
                        formData.role_id === '3' ? 'text-[#15803D]' : 'text-slate-400'
                      }`}
                    />
                    {formData.role_id === '3' && (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    )}
                  </div>
                  <div className="font-display text-sm font-bold">Participant</div>
                  <div className="text-[11px] text-slate-500">Ikut acara &amp; dapat tiket</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role_id: '2' })}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    formData.role_id === '2'
                      ? 'bg-emerald-50 border-[#16A34A] text-slate-900 shadow-sm ring-2 ring-[#22C55E]/20'
                      : 'bg-[#F4F7F5] border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <CalendarRange
                      className={`w-4 h-4 ${
                        formData.role_id === '2' ? 'text-[#15803D]' : 'text-slate-400'
                      }`}
                    />
                    {formData.role_id === '2' && (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    )}
                  </div>
                  <div className="font-display text-sm font-bold">Organizer</div>
                  <div className="text-[11px] text-slate-500">Buat &amp; kelola kegiatan</div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className="w-full pl-11 pr-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="w-full pl-11 pr-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 8 karakter"
                    className="w-full pl-11 pr-10 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password_confirmation"
                    required
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="Ulangi password"
                    className="w-full pl-11 pr-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm rounded-full shadow-lg shadow-[#16A34A]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>{isSubmitting ? 'Mendaftarkan Akun...' : 'Buat Akun Sekarang'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="text-[#15803D] font-semibold hover:text-[#16A34A] hover:underline"
            >
              Login di sini
            </Link>
          </p>
        </div>

        {/* Kolom Kanan (2 Bagian): Keunggulan Sistem Obsidian INDVIA */}
        <div className="hidden lg:flex lg:col-span-2 flex-col justify-center p-10 bg-[#050807] text-white relative overflow-hidden space-y-6">
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#22C55E]/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-[#A3E635]/15 blur-[100px]" />

          <div className="relative z-10 space-y-6">
            <img
              src="/logo-indvia.png"
              alt="INDVIA"
              className="h-9 w-auto object-contain"
            />
            <h2 className="font-display text-xl font-bold text-white leading-snug">
              Satu Akun, Akses Terintegrasi
            </h2>
            <ul className="space-y-4 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#A3E635] shrink-0 mt-0.5" />
                <span>Pantau ketersediaan kuota kursi secara real-time sebelum mendaftar.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#A3E635] shrink-0 mt-0.5" />
                <span>Tiket digital ber-QR Code terbit otomatis begitu transaksi lunas.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#A3E635] shrink-0 mt-0.5" />
                <span>Dashboard khusus Organizer untuk mengelola peserta &amp; laporan kehadiran.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}