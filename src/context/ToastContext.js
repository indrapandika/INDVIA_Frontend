'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 3500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Container Notifikasi Melayang (di bawah floating navbar, tidak menabrak widget AI) */}
      <div className="fixed top-24 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isInfo = toast.type === 'info';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-white/95 backdrop-blur-xl border shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)] transition-all ${
                isError
                  ? 'border-red-200'
                  : isInfo
                  ? 'border-slate-200/90'
                  : 'border-[#22C55E]/40'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isError
                    ? 'bg-red-50 text-red-600'
                    : isInfo
                    ? 'bg-[#050807] text-[#A3E635]'
                    : 'bg-emerald-50 text-[#15803D]'
                }`}
              >
                {isError ? (
                  <AlertCircle className="w-4 h-4" />
                ) : isInfo ? (
                  <Info className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <div
                  className={`font-display text-[11px] font-bold uppercase tracking-wider mb-0.5 ${
                    isError
                      ? 'text-red-600'
                      : isInfo
                      ? 'text-slate-900'
                      : 'text-[#15803D]'
                  }`}
                >
                  {isError ? 'Gagal' : isInfo ? 'Informasi' : 'Berhasil'}
                </div>
                <p className="text-xs font-medium text-slate-700 leading-snug">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="p-1 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);