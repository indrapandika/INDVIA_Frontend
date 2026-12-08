'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useEventStore } from '@/store/useEventStore';
import { ArrowLeft, Save, Upload, X, Plus, Trash2, Music, Sparkles } from 'lucide-react';

export default function CreateEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const invalidateCatalog = useEventStore((s) => s.invalidateCatalog);

  const [categories, setCategories] = useState([]);
  const [imageItems, setImageItems] = useState([]); // [{ file, preview }]
  const [presales, setPresales] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);

  const [formData, setFormData] = useState({
    organizer_id: '',
    title: '',
    description: '',
    price: '0',
    category_id: '',
    event_datetime: '',
    quota: '100',
    status: 'published',
  });

  const formatDateTimeForLaravel = (value) => {
    if (!value) return '';
    const replaced = value.replace('T', ' ');
    return replaced.length === 16 ? `${replaced}:00` : replaced;
  };

  const handleGenerateDescription = async () => {
    if (!formData.title.trim()) {
      showToast('Isi judul acara terlebih dahulu sebelum membuat deskripsi AI.', 'error');
      return;
    }

    setGeneratingAi(true);
    try {
      const catName =
        categories.find((c) => String(c.category_id) === String(formData.category_id))
          ?.category_name || 'Umum';

      const res = await api.post('/ai/generate-description', {
        title: formData.title,
        category: catName,
        event_datetime: formatDateTimeForLaravel(formData.event_datetime),
        price: Number(formData.price) || 0,
      });

      setFormData((prev) => ({
        ...prev,
        description: res.data?.description || '',
      }));
      showToast('Deskripsi acara berhasil dibuat oleh AI!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghasilkan deskripsi AI.', 'error');
    } finally {
      setGeneratingAi(false);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        const data = res.data.data || res.data;
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setFormData((prev) => ({ ...prev, category_id: String(data[0].category_id) }));
        }
      } catch (err) {
        showToast('Gagal memuat daftar kategori dari server.', 'error');
      }
    };

    fetchCategories();
  }, [showToast]);

  const isMusicSelected = useMemo(() => {
    const selected = categories.find(
      (cat) => String(cat.category_id) === String(formData.category_id)
    );
    if (!selected?.category_name) return false;
    const name = selected.category_name.toLowerCase();
    return name.includes('musik') || name.includes('music');
  }, [categories, formData.category_id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    const remainingSlots = 6 - imageItems.length;

    if (remainingSlots <= 0) {
      showToast('Maksimal 6 gambar per acara.', 'error');
      return;
    }

    const accepted = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!validTypes.includes(file.type)) {
        showToast(`File ${file.name} harus berformat JPG, PNG, atau WEBP.`, 'error');
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        showToast(`Ukuran ${file.name} melebihi batas 2 MB.`, 'error');
        continue;
      }
      accepted.push({ file, preview: URL.createObjectURL(file) });
    }

    if (accepted.length > 0) {
      setImageItems((prev) => [...prev, ...accepted]);
    }
    e.target.value = '';
  };

  const removeImage = (index) => {
    setImageItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addPresaleTier = () => {
    const nextNumber = presales.length + 1;
    setPresales((prev) => [
      ...prev,
      {
        name: `Presale ${nextNumber}`,
        price: '',
        starts_at: '',
        ends_at: '',
        quota: '',
      },
    ]);
  };

  const updatePresaleTier = (index, field, value) => {
    setPresales((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removePresaleTier = (index) => {
    setPresales((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user?.user_id) {
      setError('Sesi organizer tidak ditemukan. Silakan login ulang.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('organizer_id', String(user.user_id));
      payload.append('category_id', String(formData.category_id));
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('price', String(formData.price || 0));
      payload.append('event_datetime', formatDateTimeForLaravel(formData.event_datetime));
      payload.append('quota', String(formData.quota));
      payload.append('status', formData.status);

      imageItems.forEach((item) => {
        payload.append('images[]', item.file);
      });

      if (isMusicSelected && presales.length > 0) {
        const formattedPresales = presales.map((tier) => ({
          name: tier.name,
          price: Number(tier.price || 0),
          starts_at: formatDateTimeForLaravel(tier.starts_at),
          ends_at: formatDateTimeForLaravel(tier.ends_at),
          quota: tier.quota ? Number(tier.quota) : null,
        }));
        payload.append('presales', JSON.stringify(formattedPresales));
      }

      await api.post('/events', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      invalidateCatalog();
      showToast('Acara baru berhasil disimpan!', 'success');
      router.push('/organizer/events');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal menyimpan acara. Periksa kembali isian form.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all';

  return (
    <ProtectedRoute allowedRoles={['organizer', 'admin']}>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link
            href="/organizer/events"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F7F5] hover:bg-emerald-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Acara</span>
          </Link>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-9 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.1)]">
          <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
            Publikasi Acara
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-1">
            Buat Acara Baru
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Lengkapi detail acara, harga tiket, deskripsi, galeri poster A4, dan sesi presale (untuk kategori Musik).
          </p>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Multi-Image Upload Poster A4 */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Galeri Poster / Foto Acara (Maks 6 Gambar, Rasio A4, maks 2 MB/file)
              </label>

              {imageItems.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                  {imageItems.map((item, idx) => (
                    <div
                      key={item.preview}
                      className="relative aspect-[210/297] rounded-2xl overflow-hidden border border-slate-200 bg-[#050807] shadow-xs"
                    >
                      <img
                        src={item.preview}
                        alt={`Poster ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-[#15803D] text-white shadow-sm">
                          Cover Utama
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-red-600 text-white transition-colors cursor-pointer"
                        title="Hapus gambar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {imageItems.length < 6 && (
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 hover:border-[#16A34A] rounded-2xl bg-[#F4F7F5] hover:bg-emerald-50/40 cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-[#16A34A] mb-1.5" />
                  <span className="text-sm text-slate-700 font-semibold">
                    Klik untuk pilih gambar ({imageItems.length}/6)
                  </span>
                  <span className="text-xs text-slate-500 mt-0.5">
                    Bisa pilih lebih dari 1 file (JPG, PNG, WEBP)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFilesChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nama Acara
              </label>
              <input
                type="text"
                name="title"
                maxLength={100}
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="Contoh: Konser Musik Kampus 2026"
                className={inputCls}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Deskripsi Acara
                </label>
                <button
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={generatingAi}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#050807] hover:bg-[#15803D] text-[#A3E635] hover:text-white text-[11px] font-semibold disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{generatingAi ? 'Menulis...' : 'Buat dengan AI'}</span>
                </button>
              </div>
              <textarea
                name="description"
                rows={4}
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Jelaskan detail kegiatan, pembicara/pengisi acara, dan manfaat peserta..."
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Kategori
                </label>
                <select
                  name="category_id"
                  required
                  value={formData.category_id}
                  onChange={handleChange}
                  className={inputCls}
                >
                  {categories.length === 0 ? (
                    <option value="">Memuat kategori...</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat.category_id} value={cat.category_id}>
                        {cat.category_name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Harga Reguler / OTS (Rp)
                </label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  required
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0 = Gratis"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Kapasitas Kuota
                </label>
                <input
                  type="number"
                  name="quota"
                  min="1"
                  required
                  value={formData.quota}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Tanggal &amp; Waktu Pelaksanaan
                </label>
                <input
                  type="datetime-local"
                  name="event_datetime"
                  required
                  value={formData.event_datetime}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Status Acara
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputCls}
                >
                  <option value="published">Published (Tampilkan ke Peserta)</option>
                  <option value="draft">Draft (Simpan Sementara)</option>
                  <option value="ongoing">Ongoing</option>
                </select>
              </div>
            </div>

            {/* Panel Dinamis Presale Khusus Kategori Musik */}
            {isMusicSelected && (
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-[#22C55E]/35 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-sm font-bold text-[#14532D] flex items-center gap-2">
                      <Music className="w-4 h-4 text-[#16A34A]" />
                      <span>Pengaturan Sesi Presale (Khusus Kategori Musik)</span>
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Harga tiket akan otomatis berpindah dari Presale 1 ke Presale 2 dst. saat waktu berakhir terlewati.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addPresaleTier}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold rounded-full shrink-0 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Presale</span>
                  </button>
                </div>

                {presales.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    Belum ada sesi presale. Klik &quot;Tambah Presale&quot; jika ingin membuat Presale 1, Presale 2, dst.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {presales.map((tier, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#15803D] uppercase">
                            Sesi #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePresaleTier(idx)}
                            className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Nama Sesi
                            </label>
                            <input
                              type="text"
                              required
                              value={tier.name}
                              onChange={(e) => updatePresaleTier(idx, 'name', e.target.value)}
                              placeholder="Presale 1"
                              className="w-full px-3 py-2 bg-[#F4F7F5] border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-[#22C55E]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Harga (Rp)
                            </label>
                            <input
                              type="number"
                              min="0"
                              required
                              value={tier.price}
                              onChange={(e) => updatePresaleTier(idx, 'price', e.target.value)}
                              placeholder="50000"
                              className="w-full px-3 py-2 bg-[#F4F7F5] border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-[#22C55E]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Kuota Sesi (Opsional)
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={tier.quota}
                              onChange={(e) => updatePresaleTier(idx, 'quota', e.target.value)}
                              placeholder="Misal: 50"
                              className="w-full px-3 py-2 bg-[#F4F7F5] border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-[#22C55E]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Waktu Mulai
                            </label>
                            <input
                              type="datetime-local"
                              required
                              value={tier.starts_at}
                              onChange={(e) => updatePresaleTier(idx, 'starts_at', e.target.value)}
                              className="w-full px-3 py-2 bg-[#F4F7F5] border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-[#22C55E]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Waktu Berakhir
                            </label>
                            <input
                              type="datetime-local"
                              required
                              value={tier.ends_at}
                              onChange={(e) => updatePresaleTier(idx, 'ends_at', e.target.value)}
                              className="w-full px-3 py-2 bg-[#F4F7F5] border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:bg-white focus:border-[#22C55E]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || categories.length === 0}
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm rounded-full shadow-lg shadow-[#16A34A]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan & Publikasikan Acara'}</span>
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}