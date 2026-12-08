"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  User,
  Users,
  Search,
  ArrowUpRight,
  Bookmark,
  RotateCcw,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import { useEventStore } from "@/store/useEventStore";

export default function HomePage() {
  const events = useEventStore((s) => s.events);
  const categories = useEventStore((s) => s.categories);
  const loading = useEventStore((s) => s.loading);
  const error = useEventStore((s) => s.error);

  const searchQuery = useEventStore((s) => s.searchQuery);
  const selectedCategory = useEventStore((s) => s.selectedCategory);
  const sortBy = useEventStore((s) => s.sortBy);
  const showSavedOnly = useEventStore((s) => s.showSavedOnly);
  const savedEventIds = useEventStore((s) => s.savedEventIds);
  const hasHydrated = useEventStore((s) => s.hasHydrated);

  const fetchCatalog = useEventStore((s) => s.fetchCatalog);
  const setSearchQuery = useEventStore((s) => s.setSearchQuery);
  const setSelectedCategory = useEventStore((s) => s.setSelectedCategory);
  const setSortBy = useEventStore((s) => s.setSortBy);
  const setShowSavedOnly = useEventStore((s) => s.setShowSavedOnly);
  const resetFilters = useEventStore((s) => s.resetFilters);
  const toggleSaveEvent = useEventStore((s) => s.toggleSaveEvent);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  const getCategoryName = (event) => {
    if (event.category?.category_name) return event.category.category_name;
    const found = categories.find((c) => Number(c.category_id) === Number(event.category_id));
    return found?.category_name || "Umum";
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = events.filter((ev) => {
      const matchQuery =
        !q ||
        (ev.title || "").toLowerCase().includes(q) ||
        (ev.description || "").toLowerCase().includes(q) ||
        (ev.category?.category_name || "").toLowerCase().includes(q);

      const matchCat =
        selectedCategory === "all" ||
        String(ev.category_id) === String(selectedCategory);

      const matchSaved =
        !showSavedOnly || savedEventIds.includes(Number(ev.event_id));

      return matchQuery && matchCat && matchSaved;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "cheapest") {
        return Number(a.effective_price ?? a.price ?? 0) - Number(b.effective_price ?? b.price ?? 0);
      }
      if (sortBy === "soonest") {
        return new Date(a.event_datetime || 0) - new Date(b.event_datetime || 0);
      }
      if (sortBy === "seats") {
        const remA = Math.max(0, Number(a.quota || 0) - Number(a.tickets_sold ?? a.registrations_count ?? 0));
        const remB = Math.max(0, Number(b.quota || 0) - Number(b.tickets_sold ?? b.registrations_count ?? 0));
        return remB - remA;
      }
      return Number(b.event_id) - Number(a.event_id);
    });
  }, [events, searchQuery, selectedCategory, showSavedOnly, savedEventIds, sortBy]);

  const hasActiveFilter =
    Boolean(searchQuery) ||
    selectedCategory !== "all" ||
    showSavedOnly ||
    sortBy !== "newest";

  return (
    <div className="bg-[#050807]">
      {/* Dark Hero Header ala Referensi dengan Aksen Hijau INDVIA */}
      <section className="relative pt-32 pb-16 sm:pt-36 sm:pb-20 overflow-hidden bg-[#050807]">
        {/* Ambient Green & Lime Lighting */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-[520px] h-[520px] rounded-full bg-[#22C55E]/20 blur-[140px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 w-[420px] h-[260px] rounded-full bg-[#A3E635]/10 blur-[120px]" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #a3e635 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            {/* Breadcrumb ala Motivec */}
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] uppercase text-slate-400 mb-3">
              <span className="text-[#A3E635]">INDVIA</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>EVENTS</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-bold text-white tracking-tight leading-[1.08] mb-4">
              Events &amp;{" "}
              <span className="bg-gradient-to-r from-[#A3E635] via-[#22C55E] to-[#16A34A] bg-clip-text text-transparent">
                Experiences
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mb-8">
              Daftar seminar, konser, workshop, dan kompetisi dalam hitungan detik. Dapatkan tiket digital QR Code instan tanpa antre manual.
            </p>

            {/* Search & Category Bar */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari seminar, konser, workshop, atau kompetisi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E] shadow-lg shadow-black/30"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-5 py-3.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-full text-sm text-white focus:outline-none focus:border-[#A3E635] cursor-pointer"
              >
                <option value="all" className="text-slate-900">
                  Semua Kategori
                </option>
                {categories.map((cat) => (
                  <option
                    key={cat.category_id}
                    value={String(cat.category_id)}
                    className="text-slate-900"
                  >
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Kanvas Putih Katalog Acara dengan Sudut Bawah Melengkung */}
      <section className="bg-white text-slate-900 rounded-b-[36px] sm:rounded-b-[48px] shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          {/* Toolbar Filter, Bookmark & Sorting (Zustand) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-slate-100">
            <p className="text-sm text-slate-500">
              Menampilkan <strong className="text-slate-900">{filteredEvents.length}</strong> dari{" "}
              <strong className="text-slate-900">{events.length}</strong> acara tersedia
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  showSavedOnly
                    ? "bg-[#15803D] text-white border-[#15803D] shadow-md shadow-[#15803D]/20"
                    : "bg-[#F4F7F5] text-slate-700 border-slate-200 hover:border-[#22C55E]"
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    showSavedOnly ? "fill-[#A3E635] text-[#A3E635]" : "text-[#16A34A]"
                  }`}
                />
                <span>Disimpan ({hasHydrated ? savedEventIds.length : 0})</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-full bg-[#F4F7F5] border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#22C55E] cursor-pointer"
              >
                <option value="newest">Terbaru</option>
                <option value="soonest">Jadwal Terdekat</option>
                <option value="cheapest">Harga Termurah</option>
                <option value="seats">Kuota Terbanyak</option>
              </select>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => fetchCatalog(true)}
                title="Muat ulang data acara"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-[#15803D] cursor-pointer transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {loading && events.length === 0 ? (
            <div className="text-slate-500 py-20 text-center animate-pulse font-medium">
              Memuat katalog acara INDVIA...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-slate-500 py-20 text-center bg-[#F4F7F5] border border-slate-200/80 rounded-3xl">
              Belum ada acara yang tersedia atau sesuai dengan pencarian Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
              {filteredEvents.map((event) => {
                const eventId = event.event_id;
                const soldTickets = Number(event.tickets_sold ?? event.registrations_count ?? 0);
                const quota = Number(event.quota) || 0;
                const remainingSeats = Math.max(0, quota - soldTickets);
                const isFull = quota > 0 && remainingSeats <= 0;
                const fillPercent =
                  quota > 0 ? Math.min(100, Math.round((soldTickets / quota) * 100)) : 0;
                const isSaved = hasHydrated && savedEventIds.includes(Number(eventId));

                return (
                  <article
                    key={eventId}
                    className="group bg-white border border-slate-200/90 rounded-[24px] overflow-hidden flex flex-col justify-between hover:border-[#22C55E]/60 hover:-translate-y-1.5 hover:shadow-[0_20px_45px_-15px_rgba(21,128,61,0.18)] transition-all duration-300"
                  >
                    <div>
                      {/* Thumbnail Poster Acara — Format Rasio A4 Dipertahankan */}
                      <div className="p-3 pb-0">
                        <div className="relative w-full aspect-[210/297] rounded-2xl bg-gradient-to-br from-[#0B1710] via-[#102217] to-[#050807] overflow-hidden">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleSaveEvent(eventId);
                            }}
                            aria-label={isSaved ? "Hapus dari simpanan" : "Simpan acara"}
                            className={`absolute top-3 right-3 z-10 p-2 rounded-full backdrop-blur-md border transition-all cursor-pointer ${
                              isSaved
                                ? "bg-[#15803D] border-[#A3E635]/60 text-[#A3E635] shadow-lg"
                                : "bg-black/45 border-white/15 text-white hover:bg-black/70"
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                isSaved ? "fill-[#A3E635] text-[#A3E635]" : ""
                              }`}
                            />
                          </button>

                          {event.poster_url ? (
                            <img
                              src={event.poster_url}
                              alt={event.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs font-semibold tracking-wider uppercase p-6 text-center">
                              <span className="text-[#A3E635]">{getCategoryName(event)}</span>
                              <span className="text-[10px] text-slate-500 mt-1">
                                Poster A4 • INDVIA
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Konten Kartu */}
                      <div className="p-5 pb-4">
                        {/* Pill Kategori + Sisa Kursi (gaya badge Motivec) */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-[#65A30D] to-[#16A34A] text-white shadow-sm">
                            {getCategoryName(event)}
                          </span>
                          <span
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded-full ${
                              isFull
                                ? "bg-red-50 text-red-600 border border-red-200"
                                : "bg-emerald-50 text-[#15803D] border border-emerald-200"
                            }`}
                          >
                            {remainingSeats > 0 ? `Sisa ${remainingSeats} Kursi` : "Penuh"}
                          </span>
                        </div>

                        <h2 className="font-display text-lg font-bold text-slate-900 mb-3 line-clamp-2 leading-snug group-hover:text-[#15803D] transition-colors">
                          {event.title}
                        </h2>

                        <div className="space-y-2 text-xs text-slate-500 mb-4">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                            <span>{event.event_datetime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                            <span className="truncate">
                              {event.organizer?.name || `Organizer #${event.organizer_id}`}
                            </span>
                          </div>
                        </div>

                        {/* Kuota & Harga */}
                        <div className="pt-3 border-t border-slate-100">
                          <div className="flex items-center justify-between text-[11px] mb-1.5">
                            <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                              <Users className="w-3.5 h-3.5 text-[#16A34A]" />
                              Terisi {soldTickets} / {quota}
                            </span>
                            <span className="font-bold text-slate-700">{fillPercent}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isFull
                                  ? "bg-red-500"
                                  : fillPercent > 80
                                  ? "bg-amber-500"
                                  : "bg-gradient-to-r from-[#84CC16] via-[#22C55E] to-[#15803D]"
                              }`}
                              style={{ width: `${fillPercent}%` }}
                            />
                          </div>

                          <div className="font-display text-base font-bold text-[#15803D] mt-3">
                            {Number(event.effective_price ?? event.price) > 0
                              ? `Rp ${Number(event.effective_price ?? event.price).toLocaleString("id-ID")}`
                              : "Gratis"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tombol Aksi */}
                    <div className="px-5 pb-5 pt-1">
                      <Link
                        href={`/events/${event.slug || event.event_id}`}
                        className="w-full py-2.5 bg-[#050807] hover:bg-gradient-to-r hover:from-[#65A30D] hover:via-[#16A34A] hover:to-[#15803D] text-white text-xs font-semibold rounded-full flex items-center justify-center gap-1.5 transition-all"
                      >
                        <span>Lihat Detail Acara</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}