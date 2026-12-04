import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Newspaper, X } from 'lucide-react';
import type { Lang } from '../types';

interface NewsItem {
  id: string;
  title: string;
  summary?: string;
  link: string;
  source: string;
  tag: string;
  lang: 'en' | 'id';
  publishedAt: string;
}

interface NewsPayload {
  updatedAt: string;
  count: number;
  items: NewsItem[];
}

export function NewsTab({ lang }: { lang: Lang }) {
  const [data, setData] = useState<NewsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterLang, setFilterLang] = useState<'all' | 'id' | 'en'>('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${import.meta.env.BASE_URL}data/news.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active) setData(d);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const items = (data?.items || []).filter((i) => filterLang === 'all' || i.lang === filterLang);
  const selected = selectedIdx !== null ? items[selectedIdx] ?? null : null;

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null);
      else if (e.key === 'ArrowRight') setSelectedIdx((i) => (i !== null && i < items.length - 1 ? i + 1 : i));
      else if (e.key === 'ArrowLeft') setSelectedIdx((i) => (i !== null && i > 0 ? i - 1 : i));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIdx, items.length]);

  return (
    <section className="space-y-4">
      <div className="card-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[var(--fg)] flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            {lang === 'id' ? 'Berita Sekolah & Kuliah Gratis' : 'Free Education & Tuition-Free News'}
          </h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            {lang === 'id'
              ? 'Diperbarui otomatis setiap hari dari Google News (EN & ID).'
              : 'Auto-updated daily from Google News (EN & ID).'}
            {data?.updatedAt && ` · ${new Date(data.updatedAt).toLocaleDateString()}`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'id', 'en'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilterLang(f);
                setSelectedIdx(null);
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold border transition cursor-pointer ${
                filterLang === f
                  ? 'badge-primary border-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
              }`}
            >
              {f === 'all' ? (lang === 'id' ? 'Semua' : 'All') : f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card-surface rounded-2xl p-8 text-center text-sm text-[var(--fg-muted)]">
          {lang === 'id' ? 'Memuat berita...' : 'Loading news...'}
        </div>
      ) : items.length === 0 ? (
        <div className="card-surface rounded-2xl p-8 text-center text-sm text-[var(--fg-muted)]">
          {lang === 'id' ? 'Belum ada berita tersedia.' : 'No news available yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="text-left card-surface rounded-2xl p-4 hover:border-[var(--primary)] transition flex flex-col justify-between gap-2.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              <div className="space-y-1.5 w-full">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="badge-success px-2 py-0.5 rounded-full font-semibold">{item.tag}</span>
                  <span className="text-[var(--fg-muted)] tabular-nums">
                    {new Date(item.publishedAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--primary)] leading-snug">
                  {item.title}
                </h3>
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--fg-muted)] pt-1 border-t border-[var(--border-subtle)] w-full">
                <span className="truncate">{item.source}</span>
                <span className="text-[11px] font-semibold text-[var(--primary)] shrink-0">
                  {lang === 'id' ? 'Ringkasan' : 'Summary'} →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && selectedIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedIdx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="card-surface rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl border border-[var(--border)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="badge-success px-2.5 py-0.5 rounded-full font-semibold">{selected.tag}</span>
                <span className="text-[var(--fg-muted)]">{selected.source}</span>
                <span className="text-[var(--fg-muted)] tabular-nums">
                  · {new Date(selected.publishedAt).toLocaleDateString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close"
                className="p-1 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-base sm:text-lg font-bold text-[var(--fg)] leading-snug">{selected.title}</h3>
              <p className="text-sm text-[var(--fg-muted)] leading-relaxed bg-[var(--surface-subtle)] rounded-xl p-3.5 border border-[var(--border-subtle)]">
                {selected.summary || selected.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedIdx <= 0}
                  onClick={() => setSelectedIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--primary)] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'id' ? 'Sebelumnya' : 'Previous'}</span>
                </button>
                <span className="text-[11px] text-[var(--fg-muted)] tabular-nums px-1">
                  {selectedIdx + 1} / {items.length}
                </span>
                <button
                  type="button"
                  disabled={selectedIdx >= items.length - 1}
                  onClick={() => setSelectedIdx((i) => (i !== null && i < items.length - 1 ? i + 1 : i))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] disabled:opacity-40 disabled:cursor-not-allowed hover:border-[var(--primary)] cursor-pointer"
                >
                  <span>{lang === 'id' ? 'Berikutnya' : 'Next'}</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <a
                href={selected.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 transition"
              >
                <span>{lang === 'id' ? 'Buka Sumber' : 'Read Source'}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
