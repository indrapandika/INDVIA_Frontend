'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Ticket, ShieldCheck } from 'lucide-react';
import ReCAPTCHA from 'react-google-recaptcha';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // const recaptchaRef = useRef(null);
  // const [captchaToken, setCaptchaToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // if (!captchaToken) {
    //   const msg = 'Silakan centang verifikasi CAPTCHA terlebih dahulu.';
    //   setError(msg);
    //   showToast(msg, 'error');
    //   return;
    // }

    setIsSubmitting(true);

    try {
      // await login(email, password, captchaToken);
      await login(email, password);
      showToast('Selamat datang kembali! Login berhasil.', 'success');
    } catch (err) {
      console.error('Detail Login Error:', err);

      // recaptchaRef.current?.reset();
      // setCaptchaToken('');

      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || err.message || 'Proses gagal. Silakan coba lagi.';

      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-4 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 bg-white border border-slate-200/90 rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)]">
        {/* Kolom Kiri: Form Login */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
              Portal Autentikasi
            </span>
            <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight mb-2">
              Selamat Datang
            </h1>
            <p className="text-slate-500 text-sm">
              Masuk untuk mengelola acara, memantau status pendaftaran, atau mengakses tiket digital Anda.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm rounded-full shadow-lg shadow-[#16A34A]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk Sekarang'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="flex justify-center py-1">
              {/* <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
                theme="light"
                onChange={(token) => setCaptchaToken(token || '')}
                onExpired={() => setCaptchaToken('')}
              /> */}
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Belum memiliki akun?{' '}
            <Link
              href="/register"
              className="text-[#15803D] font-semibold hover:text-[#16A34A] hover:underline"
            >
              Daftar gratis di sini
            </Link>
          </p>
        </div>

        {/* Kolom Kanan: Visual Showcase Obsidian INDVIA */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-[#050807] text-white relative overflow-hidden">
          <div className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#22C55E]/25 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#A3E635]/15 blur-[100px]" />

          <div className="relative z-10">
            <img
              src="/logo-indvia.png"
              alt="INDVIA"
              className="h-9 w-auto object-contain mb-8"
            />

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-[#A3E635] mb-5">
              <ShieldCheck className="w-4 h-4" />
              <span>Terintegrasi dengan Laravel Sanctum</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-white leading-snug mb-3">
              Kelola &amp; Ikuti Acara dalam Satu Platform
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Dari publikasi seminar dan konser, verifikasi kuota otomatis, hingga penerbitan tiket QR Code untuk check-in instan.
            </p>
          </div>

          {/* Kartu Ilustrasi Tiket Melayang */}
          <div className="relative z-10 bg-white/5 backdrop-blur-md border border-[#22C55E]/35 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#A3E635]">
                Preview E-Ticket
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-[#22C55E]/20 text-[#A3E635] border border-[#22C55E]/35">
                Verified QR
              </span>
            </div>
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-gradient-to-br from-[#A3E635]/20 to-[#16A34A]/20 text-[#A3E635] border border-[#22C55E]/30">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-white">
                  INDVIA Tech &amp; Music Summit
                </div>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  ID: IND-2026-0001
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}