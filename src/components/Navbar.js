"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LogOut, User, ArrowUpRight, Menu, X } from "lucide-react";

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClass = (path) =>
    `px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide uppercase transition-all ${
      pathname === path
        ? "bg-[#22C55E]/15 text-[#15803D]"
        : "text-slate-700 hover:text-[#15803D] hover:bg-slate-100"
    }`;

  const mobileNavClass = (path) =>
    `block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
      pathname === path
        ? "bg-[#22C55E]/15 text-[#15803D]"
        : "text-slate-700 hover:bg-slate-100"
    }`;

  const renderLinks = (isMobile = false) => {
    const cls = isMobile ? mobileNavClass : navClass;
    const onClick = isMobile ? () => setMobileOpen(false) : undefined;

    return (
      <>
        <Link href="/" onClick={onClick} className={cls("/")}>
          Katalog Acara
        </Link>

        {user && role === "participant" && (
          <>
            <Link href="/participant/registrations" onClick={onClick} className={cls("/participant/registrations")}>
              Pendaftaran Saya
            </Link>
            <Link href="/participant/tickets" onClick={onClick} className={cls("/participant/tickets")}>
              Tiket Saya
            </Link>
          </>
        )}

        {user && role === "organizer" && (
          <>
            <Link href="/organizer/events" onClick={onClick} className={cls("/organizer/events")}>
              Acara Saya
            </Link>
            <Link href="/organizer/events/create" onClick={onClick} className={cls("/organizer/events/create")}>
              Buat Acara
            </Link>
            <Link href="/organizer/reports" onClick={onClick} className={cls("/organizer/reports")}>
              Laporan
            </Link>
          </>
        )}

        {user && role === "admin" && (
          <>
            <Link href="/admin/users" onClick={onClick} className={cls("/admin/users")}>
              Kelola User
            </Link>
            <Link href="/admin/categories" onClick={onClick} className={cls("/admin/categories")}>
              Kategori Acara
            </Link>
          </>
        )}

        {user && role === "checker" && (
          <Link href="/checker/events" onClick={onClick} className={cls("/checker/events")}>
            Tugas Check-in
          </Link>
        )}
      </>
    );
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 lg:px-8 pt-4 pointer-events-none">
      <nav className="max-w-7xl mx-auto pointer-events-auto bg-white/95 backdrop-blur-xl rounded-full border border-black/5 shadow-[0_14px_40px_-12px_rgba(0,0,0,0.45)] px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo INDVIA */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="bg-[#050807] px-3 py-1.5 rounded-full flex items-center justify-center shadow-sm group-hover:shadow-[#22C55E]/30 transition-all">
            <img
              src="/logo-indvia.png"
              alt="INDVIA"
              className="h-7 w-auto object-contain"
            />
          </div>
        </Link>

        {/* Menu Navigasi Desktop */}
        <div className="hidden lg:flex items-center gap-1">{renderLinks(false)}</div>

        {/* Info Profil & Tombol Auth */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200/90 transition-colors"
                title="Pengaturan Profil"
              >
                <div className="w-6 h-6 rounded-full bg-[#22C55E]/15 border border-[#22C55E]/40 flex items-center justify-center text-[#15803D]">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs text-slate-800 font-semibold hidden sm:inline max-w-[110px] truncate">
                  {user.name}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider rounded-full bg-[#15803D] text-white uppercase">
                  {role}
                </span>
              </Link>

              <button
                onClick={logout}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/80 rounded-full transition-colors cursor-pointer"
                title="Keluar dari akun"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#15803D] rounded-full transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:from-[#84CC16] hover:to-[#16A34A] text-white rounded-full shadow-lg shadow-[#16A34A]/30 transition-all"
              >
                <span>Daftar</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Toggle Mobile Menu */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Dropdown Menu Mobile */}
      {mobileOpen && (
        <div className="lg:hidden max-w-7xl mx-auto mt-2 pointer-events-auto bg-white/98 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-2xl p-3 space-y-1">
          {renderLinks(true)}
        </div>
      )}
    </header>
  );
}