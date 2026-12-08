'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { User, Mail, Shield, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/user/profile', { name, email });
      showToast('Profil akun berhasil diperbarui!', 'success');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Endpoint update profil belum tersedia di backend.',
        'info'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={[]}>
      <div className="max-w-2xl mx-auto py-4">
        <div className="bg-white border border-slate-200/90 rounded-[32px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(15,23,42,0.12)]">
          {/* Header Banner Profil Obsidian INDVIA */}
          <div className="relative h-32 bg-[#050807] overflow-hidden">
            <div className="pointer-events-none absolute -top-12 right-0 w-72 h-72 rounded-full bg-[#22C55E]/25 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-16 left-12 w-56 h-56 rounded-full bg-[#A3E635]/15 blur-[80px]" />
          </div>

          <div className="px-6 sm:px-8 pb-8">
            <div className="relative -mt-12 mb-6 flex items-end justify-between">
              <div className="w-24 h-24 rounded-2xl bg-[#050807] border-4 border-white flex items-center justify-center text-[#A3E635] shadow-lg">
                <User className="w-10 h-10" />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-[#15803D] border border-emerald-200">
                <Shield className="w-3.5 h-3.5" />
                {role || 'User'}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold text-slate-900 mb-1">
              Pengaturan Profil
            </h1>
            <p className="text-slate-500 text-sm mb-6">
              Informasi identitas akun yang terdaftar pada platform INDVIA.
            </p>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                  />
                </div>
              </div>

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
                    className="w-full pl-11 pr-4 py-3 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 mt-2 bg-gradient-to-r from-[#65A30D] via-[#16A34A] to-[#15803D] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm rounded-full shadow-lg shadow-[#16A34A]/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}