'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowUp, Mail, Phone, MapPin } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Terima kasih! Email Anda terdaftar untuk pembaruan acara INDVIA.', 'success');
    setEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#050807] text-slate-300 overflow-hidden">
      {/* Ambient Green Glow khas INDVIA */}
      <div className="pointer-events-none absolute -bottom-32 -left-24 w-[480px] h-[480px] rounded-full bg-[#16A34A]/15 blur-[130px]" />
      <div className="pointer-events-none absolute top-0 right-0 w-[360px] h-[360px] rounded-full bg-[#A3E635]/10 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Newsletter Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-12 border-b border-white/10">
          <div className="max-w-md">
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight leading-tight">
              Berlangganan Info{' '}
              <span className="bg-gradient-to-r from-[#A3E635] to-[#22C55E] bg-clip-text text-transparent">
                Acara Terbaru!
              </span>
            </h2>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md bg-white rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-xl shadow-black/40"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan alamat email Anda"
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Berlangganan"
              className="w-11 h-11 rounded-full bg-gradient-to-r from-[#84CC16] via-[#22C55E] to-[#15803D] hover:brightness-110 text-white flex items-center justify-center shrink-0 shadow-md shadow-[#16A34A]/30 transition-all cursor-pointer"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Footer Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <img
                src="/logo-indvia.png"
                alt="INDVIA"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Platform manajemen acara dan tiket digital QR Code terintegrasi untuk seminar, konser, workshop, dan kompetisi.
            </p>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="font-display text-sm font-bold text-white tracking-wide mb-4">
              Navigasi Cepat
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-[#A3E635] transition-colors">
                  Katalog Acara
                </Link>
              </li>
              <li>
                <Link href="/participant/tickets" className="hover:text-[#A3E635] transition-colors">
                  Tiket Saya
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#A3E635] transition-colors">
                  Login Akun
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#A3E635] transition-colors">
                  Daftar Peserta
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-bold text-white tracking-wide mb-4">
              Hubungi Kami
            </h3>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span>support@indvia.id</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Phone className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span>+(62) 812-3456-7890</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span>Bali, Indonesia</span>
              </div>
            </div>
          </div>

          {/* Platform Info */}
          <div>
            <h3 className="font-display text-sm font-bold text-white tracking-wide mb-4">
              Ekosistem INDVIA
            </h3>
            <div className="flex flex-wrap gap-2">
              {['Tiket QR', 'Midtrans', 'Presale', 'AI Assistant'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/10 text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>Copyright &copy; {new Date().getFullYear()} INDVIA. All Rights Reserved.</p>

          <div className="flex items-center gap-5">
            <span>Terms &amp; Conditions</span>
            <span className="text-slate-700">|</span>
            <span>Privacy Policy</span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Kembali ke atas"
              className="w-9 h-9 rounded-full border border-[#22C55E]/40 text-[#A3E635] hover:bg-[#22C55E] hover:text-slate-950 flex items-center justify-center transition-all cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}