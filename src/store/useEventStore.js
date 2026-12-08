import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '@/api/axios';

const CACHE_TTL_MS = 60 * 1000; // Cache 60 detik

export const useEventStore = create(
  persist(
    (set, get) => ({
      // --- 1. Data & Cache State ---
      events: [],
      categories: [],
      loading: false,
      error: null,
      lastFetchedAt: null,

      // --- 2. Filter & Search State ---
      searchQuery: '',
      selectedCategory: 'all',
      sortBy: 'newest', // newest | soonest | cheapest | seats
      showSavedOnly: false,

      // --- 3. Persisted Bookmark State ---
      savedEventIds: [],
      hasHydrated: false,

      // --- Actions: Hydration ---
      setHasHydrated: (state) => set({ hasHydrated: state }),

      // --- Actions: Fetch & Cache Invalidation ---
      fetchCatalog: async (force = false) => {
        const { lastFetchedAt, events, loading } = get();
        const isCacheFresh =
          lastFetchedAt && Date.now() - lastFetchedAt < CACHE_TTL_MS;

        if (!force && isCacheFresh && events.length > 0) {
          return;
        }
        if (loading) return;

        set({ loading: true, error: null });
        try {
          const [eventsRes, categoriesRes] = await Promise.all([
            api.get('/events'),
            api.get('/categories'),
          ]);

          const eventList = Array.isArray(eventsRes.data)
            ? eventsRes.data
            : eventsRes.data?.data || [];
          const categoryList = Array.isArray(categoriesRes.data)
            ? categoriesRes.data
            : categoriesRes.data?.data || [];

          set({
            events: eventList,
            categories: categoryList,
            lastFetchedAt: Date.now(),
            loading: false,
          });
        } catch (err) {
          set({
            error: err.response?.data?.message || 'Gagal memuat katalog acara.',
            loading: false,
          });
        }
      },

      // Panggil setelah daftar, bayar Midtrans, atau batal/refund agar kuota langsung segar
      invalidateCatalog: () => set({ lastFetchedAt: null }),

      // --- Actions: Filter ---
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      setSortBy: (sortBy) => set({ sortBy }),
      setShowSavedOnly: (showSavedOnly) => set({ showSavedOnly }),
      resetFilters: () =>
        set({
          searchQuery: '',
          selectedCategory: 'all',
          sortBy: 'newest',
          showSavedOnly: false,
        }),

      // --- Actions: Bookmark ---
      toggleSaveEvent: (eventId) => {
        const id = Number(eventId);
        const current = get().savedEventIds;
        const exists = current.includes(id);

        set({
          savedEventIds: exists
            ? current.filter((item) => item !== id)
            : [...current, id],
        });

        return !exists; // true jika baru disimpan, false jika dihapus
      },
    }),
    {
      name: 'eventhub-catalog-storage',
      storage: createJSONStorage(() => localStorage),
      // Hanya simpan bookmark & preferensi urutan di localStorage (bukan cache data acara)
      partialize: (state) => ({
        savedEventIds: state.savedEventIds,
        sortBy: state.sortBy,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);