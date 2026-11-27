import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ApplicationFeeType, FundingType, Lang } from '../types';
import { t } from '../lib/i18n';
import { getSkillLabel, REGION_LABELS, REGIONS, SKILL_TAXONOMY } from '../lib/taxonomy';

interface FilterSidebarProps {
  lang: Lang;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  totalMatching: number;
  activeFilterCount: number;
  onResetFilters: () => void;
  selectedAppFees: Set<ApplicationFeeType>;
  appFeeCounts: Record<ApplicationFeeType, number>;
  onToggleAppFee: (type: ApplicationFeeType) => void;
  onToggleFreeAppFeeQuick: () => void;
  selectedFunding: Set<FundingType>;
  fundingCounts: Record<FundingType, number>;
  onToggleFunding: (type: FundingType) => void;
  onToggleFreeAndFullQuick: () => void;
  maxIelts: string;
  onMaxIeltsChange: (val: string) => void;
  selectedSkills: Set<string>;
  skillCounts: Record<string, number>;
  onToggleSkill: (skillId: string) => void;
  onClearSkills: () => void;
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  countryOptions: Array<{ key: string; label: string; count: number }>;
  selectedCountries: Set<string>;
  onToggleCountry: (countryKey: string) => void;
  onClearCountries: () => void;
  sourceFilter: string;
  onSourceFilterChange: (val: string) => void;
  availableSources: string[];
}

const APP_FEE_ORDER: ApplicationFeeType[] = ['free', 'waivable', 'varies', 'paid'];
const FUNDING_ORDER: FundingType[] = ['free_tuition', 'full_waiver', 'partial_waiver', 'paid'];
const IELTS_OPTIONS = [
  { value: 'all', labelKey: 'ieltsAll' as const },
  { value: '6.0', label: '≤ 6.0' },
  { value: '6.5', label: '≤ 6.5' },
  { value: '7.0', label: '≤ 7.0' }
];

export function FilterSidebar({
  lang,
  isMobileOpen,
  onMobileClose,
  totalMatching,
  activeFilterCount,
  onResetFilters,
  selectedAppFees,
  appFeeCounts,
  onToggleAppFee,
  onToggleFreeAppFeeQuick,
  selectedFunding,
  fundingCounts,
  onToggleFunding,
  onToggleFreeAndFullQuick,
  maxIelts,
  onMaxIeltsChange,
  selectedSkills,
  skillCounts,
  onToggleSkill,
  onClearSkills,
  selectedRegion,
  onRegionChange,
  countryOptions,
  selectedCountries,
  onToggleCountry,
  onClearCountries,
  sourceFilter,
  onSourceFilterChange,
  availableSources
}: FilterSidebarProps) {
  const copy = t(lang);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);
  const [countryQuery, setCountryQuery] = useState('');
  const [sourceOpen, setSourceOpen] = useState(false);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileOpen, onMobileClose]);

  const isFreeAppFeeQuickActive =
    selectedAppFees.size === 1 && selectedAppFees.has('free');

  const appFeeLabel = (type: ApplicationFeeType) => {
    switch (type) {
      case 'free':
        return copy.appFeeFree;
      case 'waivable':
        return copy.appFeeWaivable;
      case 'varies':
        return copy.appFeeVaries;
      case 'paid':
        return copy.appFeePaid;
    }
  };

  const isFreeAndFullActive =
    selectedFunding.size === 2 &&
    selectedFunding.has('free_tuition') &&
    selectedFunding.has('full_waiver');

  const fundingLabel = (type: FundingType) => {
    switch (type) {
      case 'free_tuition':
        return copy.fundingFree;
      case 'full_waiver':
        return copy.fundingFull;
      case 'partial_waiver':
        return copy.fundingPartial;
      case 'paid':
        return copy.fundingPaid;
    }
  };

  // Sort skills by count desc (keeping selected skills visible at top slice)
  const orderedSkills = [...SKILL_TAXONOMY].sort((a, b) => {
    const selA = selectedSkills.has(a.id) ? 1 : 0;
    const selB = selectedSkills.has(b.id) ? 1 : 0;
    if (selA !== selB) return selB - selA;
    return (skillCounts[b.id] || 0) - (skillCounts[a.id] || 0);
  });
  const visibleSkills = showAllSkills ? orderedSkills : orderedSkills.slice(0, 7);

  const qCountry = countryQuery.trim().toLowerCase();
  const filteredCountries = qCountry
    ? countryOptions.filter((c) => c.label.toLowerCase().includes(qCountry) || c.key.toLowerCase().includes(qCountry))
    : countryOptions;
  const visibleCountries =
    showAllCountries || qCountry ? filteredCountries : filteredCountries.slice(0, 8);

  const sidebarContent = (
    <div className="space-y-4">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-[var(--fg)]">{copy.filterHeading}</h2>
          {activeFilterCount > 0 && (
            <span className="badge-primary px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>{copy.resetFilter}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onMobileClose}
            className="lg:hidden p-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] cursor-pointer"
            aria-label={copy.modalClose}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 1. Application Fee (LoA) */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-[var(--fg)]">{copy.appFeeSectionTitle}</div>

        <button
          type="button"
          role="switch"
          aria-checked={isFreeAppFeeQuickActive}
          onClick={onToggleFreeAppFeeQuick}
          className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
            isFreeAppFeeQuickActive
              ? 'border-[var(--success)] badge-success'
              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)]'
          }`}
        >
          <span className="truncate">{copy.appFeeQuickFree}</span>
          <span
            className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
              isFreeAppFeeQuickActive ? 'bg-[var(--success)]' : 'bg-slate-400/50'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                isFreeAppFeeQuickActive ? 'translate-x-3.5' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        <div className="space-y-1">
          {APP_FEE_ORDER.map((type) => {
            const checked = selectedAppFees.has(type);
            const count = appFeeCounts[type] || 0;
            const disabled = count === 0 && !checked;
            return (
              <label
                key={type}
                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                  checked
                    ? 'bg-[var(--bg-hero)] text-[var(--fg)] font-semibold'
                    : disabled
                    ? 'opacity-45 cursor-not-allowed text-[var(--fg-muted)]'
                    : 'text-[var(--fg)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleAppFee(type)}
                    className="rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)] cursor-pointer accent-[var(--primary)]"
                  />
                  <span className="truncate">{appFeeLabel(type)}</span>
                </span>
                <span className="text-[11px] text-[var(--fg-muted)] tabular-nums shrink-0">
                  {count.toLocaleString()}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Funding & Tuition (Unified) */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
        <div className="text-xs font-bold text-[var(--fg)]">{copy.fundingSectionTitle}</div>

        <button
          type="button"
          role="switch"
          aria-checked={isFreeAndFullActive}
          onClick={onToggleFreeAndFullQuick}
          className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
            isFreeAndFullActive
              ? 'border-[var(--success)] badge-success'
              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)]'
          }`}
        >
          <span className="truncate">{copy.fundingQuickFree}</span>
          <span
            className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
              isFreeAndFullActive ? 'bg-[var(--success)]' : 'bg-slate-400/50'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                isFreeAndFullActive ? 'translate-x-3.5' : 'translate-x-0'
              }`}
            />
          </span>
        </button>

        <div className="space-y-1">
          {FUNDING_ORDER.map((type) => {
            const checked = selectedFunding.has(type);
            const count = fundingCounts[type] || 0;
            const disabled = count === 0 && !checked;
            return (
              <label
                key={type}
                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                  checked
                    ? 'bg-[var(--bg-hero)] text-[var(--fg)] font-semibold'
                    : disabled
                    ? 'opacity-45 cursor-not-allowed text-[var(--fg-muted)]'
                    : 'text-[var(--fg)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleFunding(type)}
                    className="rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--ring)] cursor-pointer accent-[var(--primary)]"
                  />
                  <span className="truncate">{fundingLabel(type)}</span>
                </span>
                <span className="text-[11px] text-[var(--fg-muted)] tabular-nums shrink-0">
                  {count.toLocaleString()}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Max IELTS Segmented Control */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
        <div className="text-xs font-bold text-[var(--fg)]">{copy.ieltsLabel}</div>
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
          {IELTS_OPTIONS.map((opt) => {
            const active = maxIelts === opt.value;
            const label = opt.labelKey ? copy[opt.labelKey] : opt.label;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onMaxIeltsChange(opt.value)}
                className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition cursor-pointer text-center ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] shadow-xs'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Skills / Fields */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--fg)]">{copy.skillsHeading}</span>
          {selectedSkills.size > 0 && (
            <button
              type="button"
              onClick={onClearSkills}
              className="text-[11px] font-semibold text-[var(--primary)] hover:underline cursor-pointer"
            >
              {copy.clearSkills} ({selectedSkills.size})
            </button>
          )}
        </div>

        <div className="space-y-0.5">
          {visibleSkills.map((skill) => {
            const checked = selectedSkills.has(skill.id);
            const count = skillCounts[skill.id] || 0;
            const disabled = count === 0 && !checked;
            return (
              <label
                key={skill.id}
                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                  checked
                    ? 'bg-[var(--bg-hero)] text-[var(--fg)] font-semibold'
                    : disabled
                    ? 'opacity-45 cursor-not-allowed text-[var(--fg-muted)]'
                    : 'text-[var(--fg)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleSkill(skill.id)}
                    className="rounded border-[var(--border)] accent-[var(--primary)] cursor-pointer"
                  />
                  <span className="truncate">{getSkillLabel(skill.id, lang)}</span>
                </span>
                <span className="text-[11px] text-[var(--fg-muted)] tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </div>

        {orderedSkills.length > 7 && (
          <button
            type="button"
            onClick={() => setShowAllSkills((v) => !v)}
            className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer px-2"
          >
            {showAllSkills
              ? copy.hideExtraSkills
              : `${copy.showAllSkills} (${orderedSkills.length})`}
          </button>
        )}
      </div>

      {/* 4. Region & Countries */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--fg)]">{copy.regionHeading}</span>
          {selectedCountries.size > 0 && (
            <button
              type="button"
              onClick={onClearCountries}
              className="text-[11px] font-semibold text-[var(--primary)] hover:underline cursor-pointer"
            >
              {copy.clearCountries} ({selectedCountries.size})
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            const label = REGION_LABELS[region]?.[lang] || region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => onRegionChange(region)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer border ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] border-[var(--border-subtle)] hover:text-[var(--fg)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Mini Country Search */}
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-[var(--fg-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={countryQuery}
            onChange={(e) => setCountryQuery(e.target.value)}
            placeholder={copy.countrySearchPlaceholder}
            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          {countryQuery && (
            <button
              type="button"
              onClick={() => setCountryQuery('')}
              aria-label={copy.clearCountries}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="space-y-0.5 max-h-56 overflow-y-auto table-scroll pr-1">
          {visibleCountries.map((c) => {
            const checked = selectedCountries.has(c.key);
            const disabled = c.count === 0 && !checked;
            return (
              <label
                key={c.key}
                className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer transition ${
                  checked
                    ? 'bg-[var(--bg-hero)] text-[var(--fg)] font-semibold'
                    : disabled
                    ? 'opacity-45 cursor-not-allowed text-[var(--fg-muted)]'
                    : 'text-[var(--fg)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleCountry(c.key)}
                    className="rounded border-[var(--border)] accent-[var(--primary)] cursor-pointer"
                  />
                  <span className="truncate">{c.label}</span>
                </span>
                <span className="text-[11px] text-[var(--fg-muted)] tabular-nums shrink-0">
                  {c.count}
                </span>
              </label>
            );
          })}
        </div>

        {!qCountry && filteredCountries.length > 8 && (
          <button
            type="button"
            onClick={() => setShowAllCountries((v) => !v)}
            className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer px-2"
          >
            {showAllCountries
              ? copy.hideExtraCountries
              : `${copy.showAllCountries} (${filteredCountries.length})`}
          </button>
        )}
      </div>

      {/* 5. Data Source (Collapsed by default) */}
      <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
        <button
          type="button"
          onClick={() => setSourceOpen((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-bold text-[var(--fg)] cursor-pointer"
        >
          <span>{copy.sourceLabel}</span>
          {sourceOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-[var(--fg-muted)]" aria-hidden="true" />
          )}
        </button>

        {sourceOpen && (
          <select
            value={sourceFilter}
            onChange={(e) => onSourceFilterChange(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] cursor-pointer"
          >
            <option value="all">{copy.sourceAll}</option>
            {availableSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        className="hidden lg:block w-[280px] shrink-0"
        aria-label={copy.filterHeading}
      >
        <div className="card-surface rounded-2xl p-4 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto table-scroll">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={copy.filterHeading}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onMobileClose}
          />
          <div className="relative z-10 w-[86vw] max-w-[330px] h-full bg-[var(--surface)] border-r border-[var(--border)] flex flex-col shadow-2xl">
            <div className="flex-1 overflow-y-auto p-4 table-scroll">{sidebarContent}</div>
            <div className="p-3 border-t border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
              <button
                type="button"
                onClick={onMobileClose}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--primary-fg)] cursor-pointer"
              >
                {copy.filterViewResults} {totalMatching.toLocaleString()} {copy.filterViewResultsSuffix}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
