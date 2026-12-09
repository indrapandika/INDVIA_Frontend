'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useToast } from '@/context/ToastContext';
import { useEventStore } from '@/store/useEventStore';
import { FolderPlus, Trash2, Tag } from 'lucide-react';

export default function ManageCategoriesPage() {
  const { showToast } = useToast();
  const invalidateCatalog = useEventStore((s) => s.invalidateCatalog);

  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories');
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setCategories(data);
    } catch (error) {
      showToast('Gagal memuat daftar kategori dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/categories', { category_name: newCategory.trim() });
      invalidateCatalog();
      showToast(`Kategori "${newCategory.trim()}" berhasil ditambahkan.`, 'success');
      setNewCategory('');
      fetchCategories();
    } catch (error) {
      const errors = error.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : error.response?.data?.message || 'Gagal menambahkan kategori.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId, categoryName) => {
    if (!window.confirm(`Yakin ingin menghapus kategori "${categoryName}"?`)) return;

    try {
      await api.delete(`/categories/${categoryId}`);
      invalidateCatalog();
      showToast(`Kategori "${categoryName}" berhasil dihapus.`, 'success');
      fetchCategories();
    } catch (error) {
      showToast(error.response?.data?.message || 'Gagal menghapus kategori.', 'error');
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-start gap-3.5 pb-6 border-b border-slate-100">
          <div className="p-3 rounded-2xl bg-[#050807] text-[#A3E635] shadow-md shrink-0">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <span className="inline-block px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-2">
              Admin Workspace
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Kelola Kategori Acara
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Tambahkan atau hapus kategori yang tersedia saat penyelenggara membuat acara.
            </p>
          </div>
        </div>

        {/* Form Tambah Kategori */}
        <form
          onSubmit={handleAddCategory}
          className="bg-[#F4F7F5] border border-slate-200/80 rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            maxLength={50}
            required
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nama kategori baru (misal: Teknologi, Musik, Seminar, Workshop)..."
            className="flex-1 px-5 py-3 bg-white border border-slate-200 rounded-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white text-sm font-semibold rounded-full shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer shrink-0"
          >
            <FolderPlus className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : 'Tambah Kategori'}</span>
          </button>
        </form>

        {/* Tabel Daftar Kategori */}
        <div className="bg-white border border-slate-200/90 rounded-[24px] overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-12 text-center text-slate-500 animate-pulse font-medium">
              Memuat daftar kategori...
            </div>
          ) : categories.length === 0 ? (
            <div className="p-12 text-center text-slate-500">Belum ada kategori acara.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F7F5] border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-6 py-4 font-bold">ID</th>
                  <th className="px-6 py-4 font-bold">Nama Kategori</th>
                  <th className="px-6 py-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((cat) => (
                  <tr key={cat.category_id} className="hover:bg-emerald-50/35 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      #{cat.category_id}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803D] flex items-center justify-center shrink-0">
                          <Tag className="w-3.5 h-3.5" />
                        </span>
                        <span>{cat.category_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(cat.category_id, cat.category_name)}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}