import { Award, BookOpenCheck, Globe, Sparkles } from 'lucide-react';
import type { Lang } from '../types';
import { t } from '../lib/i18n';

export type KpiMatchMode = 'cv_interest' | 'cv' | 'interest' | 'skills' | 'default';

interface KpiStripProps {
  lang: Lang;
  totalMatching: number;
  freeWaiverCount: number;
  countriesCount: number;
  topMatch: number;
  matchMode: KpiMatchMode;
}

export function KpiStrip({
  lang,
  totalMatching,
  freeWaiverCount,
  countriesCount,
  topMatch,
  matchMode
}: KpiStripProps) {
  const copy = t(lang);

  const matchSub =
    matchMode === 'cv_interest'
      ? copy.kpiTopMatchBoth
      : matchMode === 'cv'
      ? copy.kpiTopMatchCv
      : matchMode === 'interest'
      ? copy.kpiTopMatchInterest
      : matchMode === 'skills'
      ? copy.kpiTopMatchSkills
      : copy.kpiTopMatchDefault;

  return (
    <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" aria-label="Summary KPIs">
      <div className="card-surface rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg badge-primary flex items-center justify-center shrink-0">
          <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[var(--fg-muted)] truncate">
            {copy.kpiPrograms}
          </div>
          <div className="text-lg font-bold text-[var(--fg)] tabular-nums leading-tight">
            {totalMatching.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="card-surface rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg badge-success flex items-center justify-center shrink-0">
          <Award className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[var(--fg-muted)] truncate">
            {copy.kpiWaiver}
          </div>
          <div className="text-lg font-bold text-[var(--success)] tabular-nums leading-tight">
            {freeWaiverCount.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="card-surface rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg badge-primary flex items-center justify-center shrink-0">
          <Globe className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[var(--fg-muted)] truncate">
            {copy.kpiCountries}
          </div>
          <div className="text-lg font-bold text-[var(--primary)] tabular-nums leading-tight">
            {countriesCount}
          </div>
        </div>
      </div>

      <div className="card-surface rounded-xl px-3.5 py-2.5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg badge-warning flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[var(--fg-muted)] truncate">
            {copy.kpiTopMatch} <span className="opacity-75">({matchSub})</span>
          </div>
          <div className="text-lg font-bold text-[var(--fg)] tabular-nums leading-tight">
            {matchMode === 'default' ? '—' : `${topMatch}%`}
          </div>
          {matchMode === 'default' && (
            <div className="text-[10px] text-[var(--fg-muted)] truncate">
              {copy.kpiPromptMatch}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
