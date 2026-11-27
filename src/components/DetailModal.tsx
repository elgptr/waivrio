import { useEffect } from 'react';
import { Bookmark, ExternalLink, Search, Sparkles, X } from 'lucide-react';
import type { CvProfile, Lang } from '../types';
import type { EnrichedProgram } from './ProgramList';
import { t } from '../lib/i18n';
import { getSkillLabel } from '../lib/taxonomy';
import { buildFallbackSearchUrl, getDisplayDomain } from '../lib/urlHelper';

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
  const matchedSet = new Set(item.match.matchedSkills);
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
              <span className="badge-primary px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums">
                {item.match.score}% Match
              </span>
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
          {cvProfile && (
            <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--bg-hero)] p-3.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>{copy.modalCvMatchTitle}</span>
              </div>
              <div className="text-xs text-[var(--fg)] flex flex-wrap gap-1.5">
                {item.match.matchedCvKeywords.length > 0 ? (
                  item.match.matchedCvKeywords.map((kw) => (
                    <span key={kw} className="badge-primary px-2 py-0.5 rounded font-semibold">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span>
                    {item.match.matchedSkills.map((s) => getSkillLabel(s, lang)).join(', ') ||
                      item.skills.map((s) => getSkillLabel(s, lang)).join(', ')}
                  </span>
                )}
              </div>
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
