'use client';

import { useState, useEffect } from 'react';
import api from '@/api/axios';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { User, Mail, Lock, Save, KeyRound } from 'lucide-react';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/profile', profileForm);
      const updatedUser = res.data?.user;

      if (updatedUser) {
        if (typeof setUser === 'function') {
          setUser(updatedUser);
        }
        if (typeof window !== 'undefined' && localStorage.getItem('user')) {
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      }

      showToast(res.data?.message || 'Profil berhasil diperbarui!', 'success');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal memperbarui profil.';
      showToast(msg, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.password !== passwordForm.password_confirmation) {
      showToast('Konfirmasi password baru tidak cocok.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/profile/password', passwordForm);
      setPasswordForm({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
      showToast(res.data?.message || 'Password berhasil diubah!', 'success');
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors
        ? Object.values(errors)[0][0]
        : err.response?.data?.message || 'Gagal mengubah password.';
      showToast(msg, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputCls =
    'w-full px-4 py-2.5 bg-[#F4F7F5] border border-slate-200 rounded-2xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/20 transition-all';

  return (
    <ProtectedRoute allowedRoles={['user', 'organizer', 'admin', 'participant', 'checker']}>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Form 1: Informasi Akun & Email */}
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <span className="inline-block px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-[#15803D] border border-emerald-200 mb-3">
            Pengaturan Akun
          </span>
          <h1 className="font-display text-2xl font-bold text-slate-900 mb-1">
            Edit Profil &amp; Email
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            Perbarui nama tampilan dan alamat email yang terhubung dengan akun INDVIA Anda.
          </p>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  maxLength={150}
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white text-sm font-semibold shadow-md shadow-[#16A34A]/20 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
            </button>
          </form>
        </div>

        {/* Form 2: Ubah Password */}
        <div className="bg-white border border-slate-200/90 rounded-[32px] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <KeyRound className="w-5 h-5 text-[#16A34A]" />
            <h2 className="font-display text-xl font-bold text-slate-900">Ubah Password</h2>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            Masukkan password saat ini untuk membuat password baru minimal 8 karakter.
          </p>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={passwordForm.current_password}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, current_password: e.target.value })
                  }
                  className={`${inputCls} pl-10`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordForm.password}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, password: e.target.value })
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordForm.password_confirmation}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#050807] hover:bg-slate-800 disabled:opacity-50 text-[#A3E635] text-sm font-semibold transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{savingPassword ? 'Memperbarui...' : 'Perbarui Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}