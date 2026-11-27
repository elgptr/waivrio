import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  RotateCcw,
  Search,
  SearchX
} from 'lucide-react';
import type { Lang, ProgramItem, ProgramMatchResult } from '../types';
import { t } from '../lib/i18n';
import { getSkillLabel, REGION_LABELS } from '../lib/taxonomy';
import { buildFallbackSearchUrl, getDisplayDomain } from '../lib/urlHelper';

export interface EnrichedProgram extends ProgramItem {
  match: ProgramMatchResult;
}

interface ProgramListProps {
  lang: Lang;
  programs: EnrichedProgram[];
  savedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onSelectDetail: (item: EnrichedProgram) => void;
  onResetFilters: () => void;
  emptyMode?: 'filter' | 'saved';
}

export function ProgramList({
  lang,
  programs,
  savedIds,
  onToggleSave,
  onSelectDetail,
  onResetFilters,
  emptyMode = 'filter'
}: ProgramListProps) {
  const copy = t(lang);
  const topRef = useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const totalPages = Math.max(1, Math.ceil(programs.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [page, totalPages]);

  const startIdx = (page - 1) * pageSize;
  const visibleRows = programs.slice(startIdx, startIdx + pageSize);

  function goToPage(nextPage: number) {
    setPage(nextPage);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderWaiverBadge(p: ProgramItem) {
    if (p.fundingType === 'free_tuition') {
      return (
        <span className="badge-success px-2 py-0.5 rounded-md text-[11px] font-semibold">
          {copy.badgeFreeTuition}
        </span>
      );
    }
    if (p.fundingType === 'full_waiver') {
      return (
        <span className="badge-success px-2 py-0.5 rounded-md text-[11px] font-semibold">
          {copy.badgeFullWaiver}
        </span>
      );
    }
    if (p.fundingType === 'partial_waiver') {
      return (
        <span className="badge-warning px-2 py-0.5 rounded-md text-[11px] font-semibold">
          {copy.badgePartial}
        </span>
      );
    }
    return (
      <span className="badge-muted px-2 py-0.5 rounded-md text-[11px] font-semibold">
        {copy.badgePaid}
      </span>
    );
  }

  if (programs.length === 0) {
    return (
      <section className="card-surface rounded-2xl py-14 px-6 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-[var(--surface-subtle)] border border-[var(--border)] mx-auto flex items-center justify-center text-[var(--fg-muted)]">
          {emptyMode === 'saved' ? (
            <Bookmark className="w-5 h-5" aria-hidden="true" />
          ) : (
            <SearchX className="w-5 h-5" aria-hidden="true" />
          )}
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[var(--fg)]">
            {emptyMode === 'saved' ? copy.savedEmptyTitle : copy.emptyTitle}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--fg-muted)] mt-1 max-w-md mx-auto">
            {emptyMode === 'saved' ? copy.savedEmptyDesc : copy.emptyDesc}
          </p>
        </div>
        {emptyMode === 'filter' && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.emptyReset}</span>
          </button>
        )}
      </section>
    );
  }

  return (
    <section ref={topRef} className="space-y-3" aria-label={copy.tableTitle}>
      {/* Program Cards */}
      <div className="space-y-2.5">
        {visibleRows.map((p) => {
          const isSaved = savedIds.has(p.id);
          const scoreClass =
            p.match.score >= 88
              ? 'badge-success'
              : p.match.score >= 70
              ? 'badge-primary'
              : 'badge-muted';
          const matchedSet = new Set([
            ...p.match.matchedSkills,
            ...p.match.matchedInterestDomains
          ]);
          const breakdownTooltip = p.match.isPersonalized
            ? [
                p.match.breakdown.abilityScore !== null
                  ? `CV/Skill: ${p.match.breakdown.abilityScore}% (${p.match.breakdown.weights.ability}%)`
                  : null,
                p.match.breakdown.interestScore !== null
                  ? `${lang === 'id' ? 'Minat' : 'Interest'}: ${p.match.breakdown.interestScore}% (${p.match.breakdown.weights.interest}%)`
                  : null,
                p.match.breakdown.eligibilityScore !== null
                  ? `${lang === 'id' ? 'Syarat' : 'Eligibility'}: ${p.match.breakdown.eligibilityScore}% (${p.match.breakdown.weights.eligibility}%)`
                  : null
              ]
                .filter(Boolean)
                .join(' · ')
            : undefined;
          const countryName = lang === 'id' ? p.country : p.countryEn;
          const regionName = REGION_LABELS[p.region]?.[lang] || p.region;
          const domain = getDisplayDomain(p.url);
          const fallbackUrl = buildFallbackSearchUrl(p);

          return (
            <article
              key={p.id}
              className={`card-surface rounded-2xl p-4 transition-colors hover:border-[var(--primary)]/50 ${
                p.isFreeWaiver ? 'row-waiver' : ''
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3.5">
                {/* Left: Main Info */}
                <div className="min-w-0 flex-1 space-y-2">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.match.isPersonalized && (
                      <span
                        title={breakdownTooltip}
                        className={`${scoreClass} px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums`}
                      >
                        {p.match.score}% Match
                      </span>
                    )}
                    {renderWaiverBadge(p)}
                    {p.applicationFeeType === 'free' && (
                      <span className="badge-success px-2 py-0.5 rounded-md text-[11px] font-semibold">
                        {copy.badgeFreeAppFee}
                      </span>
                    )}
                    {p.qsRank && (
                      <span className="badge-muted px-2 py-0.5 rounded text-[11px] font-semibold">
                        QS #{p.qsRank}
                      </span>
                    )}
                    <span className="badge-muted px-2 py-0.5 rounded text-[11px]">
                      {p.degree}
                    </span>
                    <span className="text-[11px] text-[var(--fg-muted)] opacity-80">
                      • {p.source}
                    </span>
                  </div>

                  {/* Course Title */}
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectDetail(p)}
                      className="text-left text-sm sm:text-base font-bold text-[var(--fg)] hover:text-[var(--primary)] hover:underline leading-snug cursor-pointer"
                    >
                      {p.course}
                    </button>
                  </div>

                  {/* University, Location & Duration */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--fg)]">
                      <Building2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" aria-hidden="true" />
                      <span>{p.university}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {p.city}, {countryName} ({regionName})
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{p.durationLabel}</span>
                    </span>
                  </div>

                  {/* Requirements & Skill Pills */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border)] text-[11px] font-semibold text-[var(--fg)]">
                      IELTS {p.ieltsMin} / TOEFL {p.toeflMin}
                    </span>
                    {p.match.englishEligible === true && (
                      <span className="badge-success px-1.5 py-0.5 rounded text-[11px] font-semibold">
                        CV OK
                      </span>
                    )}
                    {p.match.englishEligible === false && (
                      <span className="badge-danger px-1.5 py-0.5 rounded text-[11px] font-semibold">
                        IELTS↑
                      </span>
                    )}
                    {p.skills.map((skill) => (
                      <span
                        key={skill}
                        className={`${
                          matchedSet.has(skill) ? 'badge-primary font-semibold' : 'badge-muted'
                        } px-2 py-0.5 rounded text-[11px]`}
                      >
                        {getSkillLabel(skill, lang)}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Tuition, Bookmark & Actions */}
                <div className="flex md:flex-col items-start md:items-end justify-between gap-2.5 md:w-[235px] shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--border-subtle)]">
                  <div className="flex items-start gap-2 w-full md:justify-end">
                    <div className="md:text-right min-w-0 flex-1">
                      <div
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          p.isFreeWaiver ? 'text-[var(--success)]' : 'text-[var(--fg)]'
                        }`}
                      >
                        {p.costDisplay}
                      </div>
                      <div className="text-[11px] text-[var(--fg-muted)] truncate">
                        {p.normalTuition}
                      </div>
                      <div
                        className={`text-[11px] font-semibold truncate ${
                          p.applicationFeeType === 'free'
                            ? 'text-[var(--success)]'
                            : 'text-[var(--fg-muted)]'
                        }`}
                      >
                        {copy.appFeeLabel} {p.applicationFeeDisplay}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(p.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? copy.savedTooltip : copy.saveTooltip}
                      title={isSaved ? copy.savedTooltip : copy.saveTooltip}
                      className={`p-1.5 rounded-lg border transition cursor-pointer shrink-0 ${
                        isSaved
                          ? 'badge-warning'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
                    <button
                      type="button"
                      onClick={() => onSelectDetail(p)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
                    >
                      {copy.detailBtn}
                    </button>

                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={domain ? `${copy.applyBtn} (${domain})` : copy.applyBtn}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 transition"
                    >
                      <span>{copy.applyBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    <a
                      href={fallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={copy.fallbackSearchTooltip}
                      aria-label={copy.fallbackSearchTooltip}
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition"
                    >
                      <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div className="card-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-[var(--fg-muted)] tabular-nums">
          <span>
            {copy.paginationShowing} {startIdx + 1}–
            {Math.min(startIdx + pageSize, programs.length)} {copy.paginationOf}{' '}
            {programs.length.toLocaleString()}
          </span>
          <label className="inline-flex items-center gap-1.5">
            <span>{copy.paginationPerPage}</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] cursor-pointer"
            >
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => goToPage(Math.max(1, page - 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.prevPage}</span>
          </button>
          <span className="px-2 font-semibold text-[var(--fg)] tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => goToPage(Math.min(totalPages, page + 1))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{copy.nextPage}</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
