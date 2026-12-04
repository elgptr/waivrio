import { useEffect } from 'react';
import { Bookmark, ExternalLink, Search, Sparkles, X } from 'lucide-react';
import type { CvProfile, Lang } from '../types';
import type { EnrichedProgram } from './ProgramList';
import { t } from '../lib/i18n';
import { getSkillLabel } from '../lib/taxonomy';
import { buildFallbackSearchUrl, getDisplayDomain } from '../lib/urlHelper';
import { getScholarshipLinks } from '../lib/scholarships';

interface DetailModalProps {
  lang: Lang;
  item: EnrichedProgram | null;
  cvProfile: CvProfile | null;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
}

export function DetailModal({
  lang,
  item,
  cvProfile,
  isSaved,
  onToggleSave,
  onClose
}: DetailModalProps) {
  const copy = t(lang);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const countryLabel = lang === 'id' ? item.country : item.countryEn;
  const waiverDesc = lang === 'id' ? item.waiverNote : item.waiverNoteEn;
  const englishDesc = lang === 'id' ? item.englishNote : item.englishNoteEn;
  const academicDesc = lang === 'id' ? item.academicReq : item.academicReqEn;
  const matchedSet = new Set([
    ...item.match.matchedSkills,
    ...item.match.matchedInterestDomains
  ]);
  const domain = getDisplayDomain(item.url);
  const fallbackUrl = buildFallbackSearchUrl(item);

  const fundingBadgeLabel =
    item.fundingType === 'free_tuition'
      ? copy.badgeFreeTuition
      : item.fundingType === 'full_waiver'
      ? copy.badgeFullWaiver
      : item.fundingType === 'partial_waiver'
      ? copy.badgePartial
      : copy.badgePaid;

  const fundingBadgeClass =
    item.fundingType === 'free_tuition' || item.fundingType === 'full_waiver'
      ? 'badge-success'
      : item.fundingType === 'partial_waiver'
      ? 'badge-warning'
      : 'badge-muted';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detailModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card-surface rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-[var(--surface)] border-b border-[var(--border-subtle)] px-5 py-4 flex items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.match.isPersonalized && (
                <span className="badge-primary px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums">
                  {item.match.score}% Match
                </span>
              )}
              <span className={`${fundingBadgeClass} px-2.5 py-0.5 rounded-md text-xs font-semibold`}>
                {fundingBadgeLabel}
              </span>
              {item.applicationFeeType === 'free' && (
                <span className="badge-success px-2.5 py-0.5 rounded-md text-xs font-semibold">
                  {copy.badgeFreeAppFee}
                </span>
              )}
              {item.qsRank && (
                <span className="badge-muted px-2 py-0.5 rounded text-xs font-semibold">
                  QS #{item.qsRank}
                </span>
              )}
              <span className="badge-muted px-2 py-0.5 rounded text-xs">{item.source}</span>
            </div>
            <h3 id="detailModalTitle" className="text-base sm:text-lg font-bold text-[var(--fg)]">
              {item.course}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--fg-muted)]">
              {item.university} — {item.city}, {countryLabel} ({item.degree} • {item.durationLabel})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.modalClose}
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs sm:text-sm">
          {item.match.isPersonalized && (
            <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--bg-hero)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.matchBreakdownTitle}</span>
                </div>
                <span className="badge-primary px-2 py-0.5 rounded-full text-xs font-bold tabular-nums">
                  {item.match.score}%
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {item.match.breakdown.abilityScore !== null && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--fg)]">
                        {copy.matchAbilityLabel}
                      </span>
                      <span className="text-[var(--fg-muted)] tabular-nums">
                        <strong>{item.match.breakdown.abilityScore}%</strong> ({copy.matchWeightLabel}{' '}
                        {item.match.breakdown.weights.ability}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--primary)]"
                        style={{ width: `${item.match.breakdown.abilityScore}%` }}
                      />
                    </div>
                  </div>
                )}

                {item.match.breakdown.interestScore !== null && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--fg)]">
                        {copy.matchInterestLabel}
                      </span>
                      <span className="text-[var(--fg-muted)] tabular-nums">
                        <strong>{item.match.breakdown.interestScore}%</strong> ({copy.matchWeightLabel}{' '}
                        {item.match.breakdown.weights.interest}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--success)]"
                        style={{ width: `${item.match.breakdown.interestScore}%` }}
                      />
                    </div>
                  </div>
                )}

                {item.match.breakdown.eligibilityScore !== null && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--fg)]">
                        {copy.matchEligibilityLabel}
                      </span>
                      <span className="text-[var(--fg-muted)] tabular-nums">
                        <strong>{item.match.breakdown.eligibilityScore}%</strong> ({copy.matchWeightLabel}{' '}
                        {item.match.breakdown.weights.eligibility}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${item.match.breakdown.eligibilityScore}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {(cvProfile || item.match.matchedInterestKeywords.length > 0) && (
                <div className="pt-1 flex flex-wrap gap-1.5 text-xs">
                  {item.match.matchedCvKeywords.map((kw) => (
                    <span key={`cv-${kw}`} className="badge-primary px-2 py-0.5 rounded font-semibold">
                      CV: {kw}
                    </span>
                  ))}
                  {item.match.matchedInterestKeywords.map((kw) => (
                    <span key={`int-${kw}`} className="badge-success px-2 py-0.5 rounded font-semibold">
                      {lang === 'id' ? 'Minat' : 'Interest'}: {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4 space-y-1.5">
            <div className="text-xs font-bold text-[var(--fg)]">{copy.modalWaiverTitle}</div>
            <div
              className={`text-sm font-bold ${
                item.isFreeWaiver ? 'text-[var(--success)]' : 'text-[var(--fg)]'
              }`}
            >
              {item.costDisplay}
            </div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{waiverDesc}</p>
            <p className="text-xs text-[var(--fg-muted)]">
              {copy.modalNormalTuition} <strong>{item.normalTuition}</strong>
            </p>
            {(() => {
              const links = getScholarshipLinks(item);
              if (links.length === 0) return null;
              return (
                <div className="pt-2 mt-1 border-t border-[var(--border-subtle)] space-y-1.5">
                  <div className="text-[11px] font-bold text-[var(--fg)]">
                    {lang === 'id' ? 'Link Resmi / Daftar Beasiswa:' : 'Official Scholarship Portal(s):'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {links.map((s) => (
                      <a
                        key={s.url}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[var(--primary)] bg-[var(--surface)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-fg)] transition"
                      >
                        <span>{s.name}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 space-y-1">
            <div className="text-xs font-bold text-[var(--fg)]">{copy.modalAppFeeTitle}</div>
            <div
              className={`text-sm font-bold ${
                item.applicationFeeType === 'free'
                  ? 'text-[var(--success)]'
                  : 'text-[var(--fg)]'
              }`}
            >
              {item.applicationFeeDisplay}
            </div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              {lang === 'id' ? item.applicationFeeNote : item.applicationFeeNoteEn}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] p-3.5 space-y-1.5">
              <div className="text-xs font-bold text-[var(--fg)]">{copy.modalEnglishTitle}</div>
              <div className="text-xs font-semibold text-[var(--primary)]">
                IELTS {item.ieltsMin} / TOEFL iBT {item.toeflMin}
              </div>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{englishDesc}</p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] p-3.5 space-y-1.5">
              <div className="text-xs font-bold text-[var(--fg)]">{copy.modalAcademicTitle}</div>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{academicDesc}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[var(--fg)]">{copy.modalSkillsTitle}</div>
            <div className="flex flex-wrap gap-1.5">
              {item.skills.map((skill) => (
                <span
                  key={skill}
                  className={`${
                    matchedSet.has(skill) ? 'badge-primary font-semibold' : 'badge-muted'
                  } px-2.5 py-1 rounded-md text-xs`}
                >
                  {getSkillLabel(skill, lang)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-subtle)] px-5 py-3.5 bg-[var(--surface-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-[var(--fg-muted)]">
            {copy.modalIntakeLabel} <strong>{item.intake}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                isSaved
                  ? 'badge-warning'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={isSaved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isSaved ? copy.savedTooltip : copy.saveTooltip}</span>
            </button>

            <a
              href={fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition"
            >
              <Search className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
              <span>{copy.modalFallbackLink}</span>
            </a>

            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] hover:opacity-90 transition"
            >
              <span>
                {copy.modalOfficialPortal}
                {domain ? ` (${domain})` : ''}
              </span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
