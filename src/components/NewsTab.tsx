import { useEffect, useState } from 'react';
import { ExternalLink, Newspaper } from 'lucide-react';
import type { Lang } from '../types';

interface NewsItem {
  id: string;
  title: string;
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
              onClick={() => setFilterLang(f)}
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
          {items.map((item) => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="card-surface rounded-2xl p-4 hover:border-[var(--primary)] transition flex flex-col justify-between gap-2.5 group"
            >
              <div className="space-y-1.5">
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
              <div className="flex items-center justify-between text-xs text-[var(--fg-muted)] pt-1 border-t border-[var(--border-subtle)]">
                <span className="truncate">{item.source}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
