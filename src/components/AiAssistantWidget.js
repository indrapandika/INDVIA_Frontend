'use client';

import { useState, useRef, useEffect } from 'react';
import api from '@/api/axios';
import { Sparkles, X, Send, Bot, Loader2 } from 'lucide-react';

const QUICK_PROMPTS = [
  'Acara apa saja yang tersedia sekarang?',
  'Ada acara musik atau konser?',
  'Bagaimana aturan refund tiket?',
];

export default function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Halo! Saya INDVIA AI Assistant. Tanyakan jadwal acara, harga presale, sisa kuota, atau cara pembayaran & refund.',
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, loading]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const nextHistory = messages.slice(-4);

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', {
        message: text,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.data?.reply || 'Maaf, saya belum bisa memproses pertanyaan itu.',
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err.response?.data?.message ||
            'Gagal terhubung ke INDVIA AI. Pastikan API Key sudah diatur di backend.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[340px] sm:w-[380px] h-[500px] bg-[#0B0F0C]/95 backdrop-blur-xl border border-green-900/50 rounded-2xl shadow-2xl shadow-black/50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#569B42]/25 via-[#101812] to-[#3D7A2D]/20 border-b border-green-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#62B14B] to-[#3D7A2D] flex items-center justify-center text-white shadow-md shadow-green-950/50">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>INDVIA AI</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                </div>
                <div className="text-[10px] text-neutral-400">Asisten Katalog &amp; Tiket Real-Time</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-green-950/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#569B42] text-white rounded-br-sm'
                      : 'bg-[#141D16] border border-green-900/40 text-neutral-100 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl bg-[#141D16] border border-green-900/40 text-neutral-400 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#62B14B]" />
                  <span>Sedang mencari info acara...</span>
                </div>
              </div>
            )}

            {/* Quick Prompts saat baru mulai */}
            {messages.length === 1 && !loading && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#141D16] hover:bg-[#1B2A1E] border border-green-900/50 text-[11px] text-[#8CE073] text-left transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-green-900/40 bg-[#101812]/80 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya jadwal, harga, atau kuota..."
              disabled={loading}
              className="flex-1 px-3 py-2 rounded-xl bg-[#0B0F0C] border border-green-900/50 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#62B14B]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-[#569B42] hover:bg-[#478535] disabled:opacity-40 text-white transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#569B42] to-[#478535] hover:from-[#62B14B] hover:to-[#569B42] text-white text-xs font-bold shadow-xl shadow-green-900/40 transition-transform hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Tanya INDVIA AI</span>
        </button>
      )}
    </div>
  );
}