'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#050807]">
      <Navbar />

      {isHome ? (
        <main className="flex-1">{children}</main>
      ) : (
        <div className="flex-1 flex flex-col">
          {/* Pita header obsidian di belakang floating navbar untuk halaman internal */}
          <div className="relative bg-[#050807] pt-24 pb-7 overflow-hidden">
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[720px] h-[220px] rounded-full bg-[#22C55E]/15 blur-[110px]" />
          </div>

          {/* Kanvas putih seragam untuk Detail, Tiket, Profil, dan Dashboard */}
          <main className="flex-1 bg-white text-slate-900 rounded-t-[32px] rounded-b-[36px] sm:rounded-b-[48px] shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
              {children}
            </div>
          </main>
        </div>
      )}

      <Footer />
    </div>
  );
}