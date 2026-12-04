import { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Send, X } from 'lucide-react';
import type { Lang } from '../types';

const ENDPOINT = 'https://formsubmit.co/ajax/triad-proteksiber@proton.me';

export function FeedbackModal({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const [category, setCategory] = useState<'Feature' | 'Bug' | 'Other'>('Feature');
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `[WAIVRIO] ${category} Feedback`,
          _captcha: 'false',
          category,
          sender: sender.trim() || 'Anonymous',
          message: message.trim()
        })
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="card-surface rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-[var(--border)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--fg)] flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            {lang === 'id' ? 'Saran & Kritik WAIVRIO' : 'WAIVRIO Feedback'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {status === 'sent' ? (
          <div className="py-6 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[var(--success)] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--fg)]">
              {lang === 'id' ? 'Terima kasih! Masukan kamu sudah terkirim.' : 'Thank you! Your feedback has been sent.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-4 py-1.5 rounded-xl text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] cursor-pointer"
            >
              {lang === 'id' ? 'Tutup' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-1.5 text-xs">
              {(
                [
                  ['Feature', lang === 'id' ? 'Saran Fitur' : 'Feature'],
                  ['Bug', lang === 'id' ? 'Bug / Error' : 'Bug'],
                  ['Other', lang === 'id' ? 'Lainnya' : 'Other']
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCategory(val)}
                  className={`flex-1 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                    category === val
                      ? 'badge-primary border-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                lang === 'id'
                  ? 'Tulis saran fitur, laporan bug, atau kritik di sini...'
                  : 'Write your feature request, bug report, or feedback...'
              }
              className="w-full p-3 text-xs sm:text-sm rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />

            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder={lang === 'id' ? 'Nama / Email (opsional)' : 'Name / Email (optional)'}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />

            {status === 'error' && (
              <p className="text-xs text-[var(--danger)]">
                {lang === 'id'
                  ? 'Gagal mengirim. Coba lagi atau kirim langsung via email.'
                  : 'Failed to send. Please try again or email directly.'}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
              >
                {lang === 'id' ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={status === 'sending' || !message.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {status === 'sending'
                    ? lang === 'id'
                      ? 'Mengirim...'
                      : 'Sending...'
                    : lang === 'id'
                    ? 'Kirim'
                    : 'Send'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
