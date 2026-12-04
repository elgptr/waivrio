import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownAZ,
  ArrowUpAZ,
  BadgeCheck,
  Download,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react';
import type {
  ApplicationFeeType,
  CvProfile,
  FundingType,
  InterestProfile,
  Lang,
  ProgramItem,
  ProgramsPayload,
  SortDir,
  SortKey,
  UniversitiesPayload
} from './types';
import { computeProgramMatch } from './lib/matcher';
import { exportProgramsToCsv } from './lib/exportCsv';
import { t } from './lib/i18n';
import { getSkillLabel, REGION_LABELS, SKILL_TAXONOMY } from './lib/taxonomy';
import { Header, type ActiveTab } from './components/Header';
import { CvMatcherCard } from './components/CvMatcherCard';
import { FilterSidebar } from './components/FilterSidebar';
import { KpiStrip, type KpiMatchMode } from './components/KpiStrip';
import { ProgramList, type EnrichedProgram } from './components/ProgramList';
import { DetailModal } from './components/DetailModal';
import { WorldUniversitiesTab } from './components/WorldUniversitiesTab';
import { NewsTab } from './components/NewsTab';
import { FeedbackModal } from './components/FeedbackModal';

const LS_LANG = 'waivrio_lang';
const LS_THEME = 'waivrio_theme';
const LS_SAVED = 'waivrio_saved';
const LS_INTEREST = 'waivrio_interest';

function isDirectNonScholarship(p: ProgramItem): boolean {
  return p.source !== 'Erasmus Mundus' && p.fundingType !== 'full_waiver' && p.fundingType !== 'partial_waiver';
}

function matchesProgramFilters(
  p: ProgramItem,
  opts: {
    q: string;
    selectedSkills: Set<string>;
    selectedRegion: string;
    selectedCountries: Set<string>;
    selectedFunding: Set<FundingType>;
    selectedAppFees: Set<ApplicationFeeType>;
    sourceFilter: string;
    maxIelts: string;
    directOnly: boolean;
  },
  skip?: 'skills' | 'countries' | 'funding' | 'appFee' | 'direct'
): boolean {
  if (skip !== 'skills' && opts.selectedSkills.size > 0) {
    if (!p.skills.some((s) => opts.selectedSkills.has(s))) return false;
  }
  if (opts.selectedRegion !== 'All' && p.region !== opts.selectedRegion) return false;
  if (skip !== 'countries' && opts.selectedCountries.size > 0) {
    if (!opts.selectedCountries.has(p.countryEn)) return false;
  }
  if (skip !== 'funding' && opts.selectedFunding.size > 0) {
    if (!opts.selectedFunding.has(p.fundingType)) return false;
  }
  if (skip !== 'appFee' && opts.selectedAppFees.size > 0) {
    if (!opts.selectedAppFees.has(p.applicationFeeType)) return false;
  }
  if (opts.sourceFilter !== 'all' && p.source !== opts.sourceFilter) return false;
  if (opts.maxIelts !== 'all' && p.ieltsMin > parseFloat(opts.maxIelts)) return false;
  if (skip !== 'direct' && opts.directOnly && !isDirectNonScholarship(p)) return false;

  if (opts.q) {
    const hay =
      `${p.country} ${p.countryEn} ${p.city} ${p.university} ${p.course} ${p.degree} ${p.waiverNote} ${p.waiverNoteEn} ${p.skills.join(' ')}`.toLowerCase();
    if (!hay.includes(opts.q)) return false;
  }
  return true;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const stored = localStorage.getItem(LS_LANG) ?? localStorage.getItem('waiverpath_lang');
    return stored === 'id' ? 'id' : 'en';
  });

  const [isDark, setIsDark] = useState<boolean>(
    () => (localStorage.getItem(LS_THEME) ?? localStorage.getItem('waiverpath_theme')) === 'dark'
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('explorer');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [programsData, setProgramsData] = useState<ProgramsPayload | null>(null);
  const [universitiesData, setUniversitiesData] = useState<UniversitiesPayload | null>(null);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [loadingUniversities, setLoadingUniversities] = useState(false);

  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(LS_SAVED) ?? localStorage.getItem('waiverpath_saved');
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Filters & CV State
  const [cvProfile, setCvProfile] = useState<CvProfile | null>(null);
  const [interestProfile, setInterestProfile] = useState<InterestProfile>(() => {
    try {
      const raw = localStorage.getItem(LS_INTEREST);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          domains: Array.isArray(parsed.domains) ? parsed.domains : [],
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
          orientation:
            parsed.orientation === 'cv_first' || parsed.orientation === 'pivot'
              ? parsed.orientation
              : 'balanced'
        };
      }
    } catch {
      // ignore malformed storage
    }
    return { domains: [], keywords: [], orientation: 'balanced' };
  });
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const [selectedSkills, setSelectedSkills] = useState<Set<string>>(new Set());
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCountries, setSelectedCountries] = useState<Set<string>>(new Set());
  const [selectedFunding, setSelectedFunding] = useState<Set<FundingType>>(new Set());
  const [selectedAppFees, setSelectedAppFees] = useState<Set<ApplicationFeeType>>(new Set());
  const [directOnly, setDirectOnly] = useState<boolean>(false);
  const [maxIelts, setMaxIelts] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('recommended');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const [detailItem, setDetailItem] = useState<EnrichedProgram | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem(LS_THEME, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LS_LANG, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(LS_SAVED, JSON.stringify(Array.from(savedIds)));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem(LS_INTEREST, JSON.stringify(interestProfile));
  }, [interestProfile]);

  useEffect(() => {
    fetch('./data/programs.json')
      .then((res) => res.json())
      .then((json: ProgramsPayload) => setProgramsData(json))
      .catch((err) => console.error('Failed to load programs.json:', err))
      .finally(() => setLoadingPrograms(false));
  }, []);

  useEffect(() => {
    if (activeTab !== 'universities' || universitiesData || loadingUniversities) return;
    setLoadingUniversities(true);
    fetch('./data/universities.json')
      .then((res) => res.json())
      .then((json: UniversitiesPayload) => setUniversitiesData(json))
      .catch((err) => console.error('Failed to load universities.json:', err))
      .finally(() => setLoadingUniversities(false));
  }, [activeTab, universitiesData, loadingUniversities]);

  const allPrograms = programsData?.programs || [];

  function handleCvReady(profile: CvProfile | null) {
    setCvProfile(profile);
    if (profile && profile.topDomains.length > 0) {
      setSelectedSkills(new Set(profile.topDomains.slice(0, 3).map((d) => d.skillId)));
      setSortBy('recommended');
      setSortDir('desc');
    } else if (!profile) {
      setSelectedSkills(new Set());
    }
  }

  const availableSources = useMemo(() => {
    const set = new Set<string>();
    for (const p of allPrograms) set.add(p.source);
    return Array.from(set).sort();
  }, [allPrograms]);

  const filterOpts = useMemo(
    () => ({
      q: deferredSearch.trim().toLowerCase(),
      selectedSkills,
      selectedRegion,
      selectedCountries,
      selectedFunding,
      selectedAppFees,
      sourceFilter,
      maxIelts,
      directOnly
    }),
    [
      deferredSearch,
      selectedSkills,
      selectedRegion,
      selectedCountries,
      selectedFunding,
      selectedAppFees,
      sourceFilter,
      maxIelts,
      directOnly
    ]
  );

  // Dynamic cross-filtered facet counts so users avoid dead-end zero-result clicks
  const skillCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of SKILL_TAXONOMY) counts[s.id] = 0;
    for (const p of allPrograms) {
      if (!matchesProgramFilters(p, filterOpts, 'skills')) continue;
      for (const s of p.skills) {
        counts[s] = (counts[s] || 0) + 1;
      }
    }
    return counts;
  }, [allPrograms, filterOpts]);

  const fundingCounts = useMemo(() => {
    const counts: Record<FundingType, number> = {
      free_tuition: 0,
      full_waiver: 0,
      partial_waiver: 0,
      paid: 0
    };
    for (const p of allPrograms) {
      if (!matchesProgramFilters(p, filterOpts, 'funding')) continue;
      counts[p.fundingType] = (counts[p.fundingType] || 0) + 1;
    }
    return counts;
  }, [allPrograms, filterOpts]);

  const directCount = useMemo(() => {
    let count = 0;
    for (const p of allPrograms) {
      if (isDirectNonScholarship(p) && matchesProgramFilters(p, filterOpts, 'direct')) count += 1;
    }
    return count;
  }, [allPrograms, filterOpts]);

  const appFeeCounts = useMemo(() => {
    const counts: Record<ApplicationFeeType, number> = {
      free: 0,
      waivable: 0,
      varies: 0,
      paid: 0
    };
    for (const p of allPrograms) {
      if (!matchesProgramFilters(p, filterOpts, 'appFee')) continue;
      counts[p.applicationFeeType] = (counts[p.applicationFeeType] || 0) + 1;
    }
    return counts;
  }, [allPrograms, filterOpts]);

  const countryOptions = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const p of allPrograms) {
      if (selectedRegion !== 'All' && p.region !== selectedRegion) continue;
      const key = p.countryEn;
      const label = lang === 'id' ? p.country : p.countryEn;
      if (!map.has(key)) map.set(key, { label, count: 0 });
      if (matchesProgramFilters(p, filterOpts, 'countries')) {
        const prev = map.get(key)!;
        prev.count += 1;
      }
    }
    return Array.from(map.entries())
      .map(([key, info]) => ({ key, label: info.label, count: info.count }))
      .sort((a, b) => {
        const selA = selectedCountries.has(a.key) ? 1 : 0;
        const selB = selectedCountries.has(b.key) ? 1 : 0;
        if (selA !== selB) return selB - selA;
        return b.count - a.count || a.label.localeCompare(b.label);
      });
  }, [allPrograms, selectedRegion, lang, filterOpts, selectedCountries]);

  const filteredAndSorted: EnrichedProgram[] = useMemo(() => {
    const enriched: EnrichedProgram[] = [];
    for (const p of allPrograms) {
      if (!matchesProgramFilters(p, filterOpts)) continue;
      const match = computeProgramMatch(p, selectedSkills, cvProfile, interestProfile);
      enriched.push({ ...p, match });
    }

    const dir = sortDir === 'asc' ? 1 : -1;
    enriched.sort((a, b) => {
      switch (sortBy) {
        case 'country': {
          const ca = lang === 'id' ? a.country : a.countryEn;
          const cb = lang === 'id' ? b.country : b.countryEn;
          const cmp = ca.localeCompare(cb);
          return cmp !== 0 ? cmp * dir : a.course.localeCompare(b.course);
        }
        case 'course':
          return a.course.localeCompare(b.course) * dir;
        case 'university':
          return a.university.localeCompare(b.university) * dir;
        case 'cost': {
          const cmp = (a.effectiveCostUsd - b.effectiveCostUsd) * dir;
          return cmp !== 0 ? cmp : b.match.score - a.match.score;
        }
        case 'duration': {
          const cmp = (a.durationMonths - b.durationMonths) * dir;
          return cmp !== 0 ? cmp : a.course.localeCompare(b.course);
        }
        case 'recommended':
        default: {
          if (a.match.score !== b.match.score) return (a.match.score - b.match.score) * dir;
          const freeAppA = a.applicationFeeType === 'free' ? 1 : 0;
          const freeAppB = b.applicationFeeType === 'free' ? 1 : 0;
          if (freeAppA !== freeAppB) return (freeAppA - freeAppB) * dir;
          if (a.isFreeWaiver !== b.isFreeWaiver) return (a.isFreeWaiver ? 1 : -1) * dir;
          const rankA = a.qsRank ?? 9999;
          const rankB = b.qsRank ?? 9999;
          return rankA - rankB;
        }
      }
    });

    return enriched;
  }, [allPrograms, filterOpts, selectedSkills, cvProfile, interestProfile, sortBy, sortDir, lang]);

  const savedPrograms: EnrichedProgram[] = useMemo(() => {
    return allPrograms
      .filter((p) => savedIds.has(p.id))
      .map((p) => ({
        ...p,
        match: computeProgramMatch(p, selectedSkills, cvProfile, interestProfile)
      }));
  }, [allPrograms, savedIds, selectedSkills, cvProfile, interestProfile]);

  const kpiStats = useMemo(() => {
    const freeWaiverCount = filteredAndSorted.filter((p) => p.isFreeWaiver).length;
    const countriesCount = new Set(filteredAndSorted.map((p) => p.countryEn)).size;
    const topMatch =
      filteredAndSorted.length > 0 ? Math.max(...filteredAndSorted.map((p) => p.match.score)) : 0;
    return { freeWaiverCount, countriesCount, topMatch };
  }, [filteredAndSorted]);

  const activeFilterCount =
    (search.trim() ? 1 : 0) +
    selectedAppFees.size +
    (directOnly ? 1 : 0) +
    selectedFunding.size +
    (maxIelts !== 'all' ? 1 : 0) +
    selectedSkills.size +
    (selectedRegion !== 'All' ? 1 : 0) +
    selectedCountries.size +
    (sourceFilter !== 'all' ? 1 : 0);

  function handleSortChange(key: SortKey) {
    setSortBy(key);
    setSortDir(key === 'recommended' ? 'desc' : 'asc');
  }

  function handleToggleAppFee(type: ApplicationFeeType) {
    setSelectedAppFees((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  function handleToggleFreeAppFeeQuick() {
    const isActive = selectedAppFees.size === 1 && selectedAppFees.has('free');
    setSelectedAppFees(isActive ? new Set() : new Set(['free']));
  }

  function handleToggleFunding(type: FundingType) {
    setSelectedFunding((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  function handleToggleFreeAndFullQuick() {
    const isAlreadyActive =
      selectedFunding.size === 2 &&
      selectedFunding.has('free_tuition') &&
      selectedFunding.has('full_waiver');
    if (isAlreadyActive) {
      setSelectedFunding(new Set());
    } else {
      setSelectedFunding(new Set(['free_tuition', 'full_waiver']));
    }
  }

  function handleToggleSkill(skillId: string) {
    setSelectedSkills((prev) => {
      const next = new Set(prev);
      if (next.has(skillId)) next.delete(skillId);
      else next.add(skillId);
      return next;
    });
  }

  function handleRegionChange(region: string) {
    setSelectedRegion(region);
    if (region !== 'All') {
      const valid = new Set(allPrograms.filter((p) => p.region === region).map((p) => p.countryEn));
      setSelectedCountries((prev) => new Set(Array.from(prev).filter((c) => valid.has(c))));
    }
  }

  function handleToggleCountry(countryKey: string) {
    setSelectedCountries((prev) => {
      const next = new Set(prev);
      if (next.has(countryKey)) next.delete(countryKey);
      else next.add(countryKey);
      return next;
    });
  }

  function handleToggleSave(id: string) {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Strictly resets filters without wiping an uploaded CV profile
  function handleResetFilters() {
    setSearch('');
    setSelectedSkills(new Set());
    setSelectedRegion('All');
    setSelectedCountries(new Set());
    setSelectedFunding(new Set());
    setSelectedAppFees(new Set());
    setDirectOnly(false);
    setMaxIelts('all');
    setSourceFilter('all');
    setSortBy('recommended');
    setSortDir('desc');
  }

  const copy = t(lang);
  const hasInterestInput =
    interestProfile.domains.length > 0 || interestProfile.keywords.length > 0;
  const matchMode: KpiMatchMode =
    cvProfile && hasInterestInput
      ? 'cv_interest'
      : cvProfile
      ? 'cv'
      : hasInterestInput
      ? 'interest'
      : selectedSkills.size > 0
      ? 'skills'
      : 'default';

  const appFeeChipLabel = (a: ApplicationFeeType) => {
    switch (a) {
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

  const fundingChipLabel = (f: FundingType) => {
    switch (f) {
      case 'free_tuition':
        return copy.badgeFreeTuition;
      case 'full_waiver':
        return copy.badgeFullWaiver;
      case 'partial_waiver':
        return copy.badgePartial;
      case 'paid':
        return copy.badgePaid;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 space-y-4">
        <Header
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'id' ? 'en' : 'id'))}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenFeedback={() => setFeedbackOpen(true)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          totalProgramsCount={programsData?.totalCount || 0}
          universitiesCount={universitiesData?.count || 0}
          savedCount={savedIds.size}
        />

        {activeTab === 'explorer' && (
          <>
            <CvMatcherCard
              lang={lang}
              cvProfile={cvProfile}
              onProfileReady={handleCvReady}
              onApplyIelts={(val) => setMaxIelts(val)}
              interestProfile={interestProfile}
              onInterestChange={setInterestProfile}
            />

            <div className="flex flex-col lg:flex-row items-start gap-4">
              <FilterSidebar
                lang={lang}
                isMobileOpen={mobileFilterOpen}
                onMobileClose={() => setMobileFilterOpen(false)}
                totalMatching={filteredAndSorted.length}
                activeFilterCount={activeFilterCount}
                onResetFilters={handleResetFilters}
                selectedAppFees={selectedAppFees}
                appFeeCounts={appFeeCounts}
                onToggleAppFee={handleToggleAppFee}
                onToggleFreeAppFeeQuick={handleToggleFreeAppFeeQuick}
                selectedFunding={selectedFunding}
                fundingCounts={fundingCounts}
                onToggleFunding={handleToggleFunding}
                onToggleFreeAndFullQuick={handleToggleFreeAndFullQuick}
                maxIelts={maxIelts}
                onMaxIeltsChange={setMaxIelts}
                selectedSkills={selectedSkills}
                skillCounts={skillCounts}
                onToggleSkill={handleToggleSkill}
                onClearSkills={() => setSelectedSkills(new Set())}
                selectedRegion={selectedRegion}
                onRegionChange={handleRegionChange}
                countryOptions={countryOptions}
                selectedCountries={selectedCountries}
                onToggleCountry={handleToggleCountry}
                onClearCountries={() => setSelectedCountries(new Set())}
                sourceFilter={sourceFilter}
                onSourceFilterChange={setSourceFilter}
                availableSources={availableSources}
              />

              {/* Main Content Area */}
              <div className="flex-1 min-w-0 w-full space-y-3.5">
                {/* Search + Mobile Filter + Sort + Export Toolbar */}
                <div className="card-surface rounded-2xl p-3 sm:p-3.5 space-y-2.5">
                  <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                    <div className="relative flex-1 min-w-0">
                      <Search
                        className="w-4 h-4 text-[var(--fg-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="programSearch"
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={copy.searchPlaceholder}
                        aria-label={copy.searchLabel}
                        className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                      />
                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          aria-label={copy.clearAllFilters}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-pressed={selectedAppFees.size === 1 && selectedAppFees.has('free')}
                        onClick={handleToggleFreeAppFeeQuick}
                        title={copy.quickFreeLoaTooltip}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                          selectedAppFees.size === 1 && selectedAppFees.has('free')
                            ? 'badge-success border-[var(--success)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--success)]'
                        }`}
                      >
                        <BadgeCheck
                          className={`w-3.5 h-3.5 ${
                            selectedAppFees.size === 1 && selectedAppFees.has('free')
                              ? 'text-[var(--success)]'
                              : 'text-[var(--primary)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{copy.quickFreeLoaBtn}</span>
                        <span className="opacity-80 tabular-nums">({appFeeCounts.free})</span>
                      </button>

                      <button
                        type="button"
                        aria-pressed={directOnly}
                        onClick={() => setDirectOnly((v) => !v)}
                        title={copy.quickDirectOnlyTooltip}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                          directOnly
                            ? 'badge-primary border-[var(--primary)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)]'
                        }`}
                      >
                        <span>{copy.quickDirectOnlyBtn}</span>
                        <span className="opacity-80 tabular-nums">({directCount})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMobileFilterOpen(true)}
                        className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                        <span>{copy.filterMobileBtn}</span>
                        {activeFilterCount > 0 && (
                          <span className="badge-primary px-1.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums">
                            {activeFilterCount}
                          </span>
                        )}
                      </button>

                      <select
                        id="sortSelect"
                        aria-label={copy.sortLabel}
                        value={sortBy}
                        onChange={(e) => handleSortChange(e.target.value as SortKey)}
                        className="px-3 py-2 text-xs font-medium rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] cursor-pointer"
                      >
                        <option value="recommended">{copy.sortRecommended}</option>
                        <option value="country">{copy.sortCountry}</option>
                        <option value="course">{copy.sortCourse}</option>
                        <option value="university">{copy.sortUniversity}</option>
                        <option value="cost">{copy.sortCost}</option>
                        <option value="duration">{copy.sortDuration}</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
                        title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
                      >
                        {sortDir === 'asc' ? (
                          <ArrowUpAZ className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                        ) : (
                          <ArrowDownAZ className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                        )}
                        <span>{sortDir === 'asc' ? 'ASC' : 'DESC'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => exportProgramsToCsv(filteredAndSorted, lang)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                        <span>{copy.exportCsv}</span>
                      </button>
                    </div>
                  </div>

                  {/* Active Filter Chips */}
                  {activeFilterCount > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)] text-xs">
                      <span className="text-[11px] font-semibold text-[var(--fg-muted)] mr-0.5">
                        {copy.activeFiltersLabel}
                      </span>

                      {search.trim() && (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>“{search.trim()}”</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}

                      {directOnly && (
                        <button
                          type="button"
                          onClick={() => setDirectOnly(false)}
                          className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{copy.quickDirectOnlyBtn}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}

                      {Array.from(selectedAppFees).map((a) => (
                        <button
                          key={a}
                          type="button"
                          onClick={() => handleToggleAppFee(a)}
                          className="inline-flex items-center gap-1 badge-success px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{appFeeChipLabel(a)}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      ))}

                      {Array.from(selectedFunding).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => handleToggleFunding(f)}
                          className="inline-flex items-center gap-1 badge-success px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{fundingChipLabel(f)}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      ))}

                      {maxIelts !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setMaxIelts('all')}
                          className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>IELTS ≤ {maxIelts}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}

                      {selectedRegion !== 'All' && (
                        <button
                          type="button"
                          onClick={() => handleRegionChange('All')}
                          className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{REGION_LABELS[selectedRegion]?.[lang] || selectedRegion}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}

                      {Array.from(selectedCountries).map((c) => {
                        const opt = countryOptions.find((o) => o.key === c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleToggleCountry(c)}
                            className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                          >
                            <span>{opt?.label || c}</span>
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        );
                      })}

                      {Array.from(selectedSkills).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleToggleSkill(s)}
                          className="inline-flex items-center gap-1 badge-primary px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{getSkillLabel(s, lang)}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      ))}

                      {sourceFilter !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSourceFilter('all')}
                          className="inline-flex items-center gap-1 badge-muted px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{sourceFilter}</span>
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--fg-muted)] hover:text-[var(--primary)] ml-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        <span>{copy.clearAllFilters}</span>
                      </button>
                    </div>
                  )}
                </div>

                <KpiStrip
                  lang={lang}
                  totalMatching={filteredAndSorted.length}
                  freeWaiverCount={kpiStats.freeWaiverCount}
                  countriesCount={kpiStats.countriesCount}
                  topMatch={kpiStats.topMatch}
                  matchMode={matchMode}
                />

                {loadingPrograms ? (
                  <div className="card-surface rounded-2xl p-12 text-center text-sm text-[var(--fg-muted)]">
                    Loading Master’s catalog...
                  </div>
                ) : (
                  <ProgramList
                    lang={lang}
                    programs={filteredAndSorted}
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    onSelectDetail={setDetailItem}
                    onResetFilters={handleResetFilters}
                  />
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'universities' && (
          <WorldUniversitiesTab
            lang={lang}
            data={universitiesData}
            loading={loadingUniversities}
          />
        )}

        {activeTab === 'news' && <NewsTab lang={lang} />}

        {activeTab === 'saved' && (
          <div className="space-y-3.5">
            <div className="card-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[var(--fg)]">
                  {copy.savedHeading}
                </h2>
                <span className="badge-primary px-2 py-0.5 rounded-full text-xs font-bold tabular-nums">
                  {savedPrograms.length}
                </span>
              </div>
              {savedPrograms.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportProgramsToCsv(savedPrograms, lang)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>{copy.exportCsv}</span>
                </button>
              )}
            </div>

            <ProgramList
              lang={lang}
              programs={savedPrograms}
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              onSelectDetail={setDetailItem}
              onResetFilters={handleResetFilters}
              emptyMode="saved"
            />
          </div>
        )}

        <footer className="px-1 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
          <span>{copy.footerSources}</span>
          {programsData?.updatedAt && (
            <span>
              {copy.footerSync} {programsData.updatedAt.slice(0, 10)}
            </span>
          )}
        </footer>
      </div>

      {feedbackOpen && <FeedbackModal lang={lang} onClose={() => setFeedbackOpen(false)} />}

      <DetailModal
        lang={lang}
        item={detailItem}
        cvProfile={cvProfile}
        isSaved={detailItem ? savedIds.has(detailItem.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setDetailItem(null)}
      />
    </div>
  );
}
