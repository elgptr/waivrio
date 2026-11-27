import { useDeferredValue, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Globe2, Search } from 'lucide-react';
import type { Lang, UniversitiesPayload } from '../types';
import { t } from '../lib/i18n';

interface WorldUniversitiesTabProps {
  lang: Lang;
  data: UniversitiesPayload | null;
  loading: boolean;
}

export function WorldUniversitiesTab({ lang, data, loading }: WorldUniversitiesTabProps) {
  const copy = t(lang);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const deferredSearch = useDeferredValue(search.trim().toLowerCase());

  const countries = useMemo(() => {
    if (!data) return [];
    const set = new Set<string>();
    for (const item of data.items) set.add(item[1]);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.items.filter(([name, ctry, , domain]) => {
      if (country !== 'ALL' && ctry !== country) return false;
      if (deferredSearch) {
        const hay = `${name} ${ctry} ${domain}`.toLowerCase();
        if (!hay.includes(deferredSearch)) return false;
      }
      return true;
    });
  }, [data, country, deferredSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section className="card-surface rounded-2xl overflow-hidden space-y-0">
      <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl badge-primary flex items-center justify-center shrink-0">
            <Globe2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--fg)]">{copy.uniDirTitle}</h2>
            <p className="text-xs sm:text-sm text-[var(--fg-muted)]">{copy.uniDirDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search
              className="w-4 h-4 text-[var(--fg-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={copy.uniSearchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] cursor-pointer"
            >
              <option value="ALL">
                {copy.uniCountryAll} ({countries.length})
              </option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[var(--fg-muted)]">Loading...</div>
      ) : (
        <>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[var(--surface-subtle)] border-b border-[var(--border)] text-xs font-semibold text-[var(--fg-muted)]">
                <tr>
                  <th className="px-4 py-3">{copy.uniNameCol}</th>
                  <th className="px-4 py-3 w-[180px]">{copy.uniCountryCol}</th>
                  <th className="px-4 py-3 w-[200px]">{copy.uniDomainCol}</th>
                  <th className="px-4 py-3 w-[290px] text-right">{copy.uniActionCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {visible.map(([name, ctry, alpha2, domain, webPage], idx) => {
                  const siteUrl = webPage || (domain ? `https://${domain}` : '#');
                  const searchQuery = encodeURIComponent(
                    `site:${domain || name} "Master" ("tuition waiver" OR "scholarship" OR "admissions")`
                  );
                  return (
                    <tr key={`${name}-${ctry}-${idx}`} className="row-hover">
                      <td className="px-4 py-3 font-semibold text-[var(--fg)]">{name}</td>
                      <td className="px-4 py-3 text-[var(--fg-muted)]">
                        {ctry} {alpha2 ? `(${alpha2})` : ''}
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--fg-muted)]">{domain || '-'}</td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <a
                          href={siteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] font-semibold hover:border-[var(--primary)]"
                        >
                          <span>{copy.uniVisitSite}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                        <a
                          href={`https://www.google.com/search?q=${searchQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] font-semibold hover:opacity-90"
                        >
                          <span>{copy.uniFindWaiver}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--fg-muted)]">
            <span className="tabular-nums">
              {copy.paginationShowing} {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} {copy.paginationOf}{' '}
              {filtered.length.toLocaleString()}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.prevPage}</span>
              </button>
              <span className="px-2 font-semibold text-[var(--fg)] tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-40 cursor-pointer"
              >
                <span>{copy.nextPage}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
