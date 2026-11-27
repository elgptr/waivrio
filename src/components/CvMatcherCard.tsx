import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Compass,
  FileText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Zap
} from 'lucide-react';
import type { CvProfile, InterestProfile, Lang, MatchOrientation } from '../types';
import { analyzeCvText, parseCvFileOffline, SAMPLE_CV_TEXT } from '../lib/cvParser';
import { t } from '../lib/i18n';
import { getSkillLabel, SKILL_TAXONOMY } from '../lib/taxonomy';

interface CvMatcherCardProps {
  lang: Lang;
  cvProfile: CvProfile | null;
  onProfileReady: (profile: CvProfile | null) => void;
  onApplyIelts: (ieltsVal: string) => void;
  interestProfile: InterestProfile;
  onInterestChange: (next: InterestProfile) => void;
}

export function CvMatcherCard({
  lang,
  cvProfile,
  onProfileReady,
  onApplyIelts,
  interestProfile,
  onInterestChange
}: CvMatcherCardProps) {
  const copy = t(lang);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isInputOpen, setIsInputOpen] = useState(true);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [showInterestDomains, setShowInterestDomains] = useState(false);
  const [keywordInput, setKeywordInput] = useState(() => interestProfile.keywords.join(', '));

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setErrorMsg(null);
    setIsParsing(true);
    try {
      const profile = await parseCvFileOffline(file);
      if (profile.charCount < 20) {
        setErrorMsg(
          lang === 'id'
            ? 'PDF tidak mengandung teks terbaca (kemungkinan hasil scan gambar). Coba gunakan "Tempel Teks".'
            : 'No selectable text found in PDF (likely a scanned image). Please use "Paste Text".'
        );
      } else {
        onProfileReady(profile);
        setShowPasteBox(false);
        setIsExpanded(false);
      }
    } catch (err) {
      setErrorMsg(
        lang === 'id'
          ? `Gagal membaca file CV: ${err instanceof Error ? err.message : 'Format tidak didukung'}`
          : `Failed to read CV file: ${err instanceof Error ? err.message : 'Unsupported format'}`
      );
    } finally {
      setIsParsing(false);
    }
  }

  function handleAnalyzePasted() {
    if (pastedText.trim().length < 20) return;
    setErrorMsg(null);
    const profile = analyzeCvText(pastedText, lang === 'id' ? 'Teks-CV.txt' : 'Pasted-CV.txt');
    onProfileReady(profile);
    setShowPasteBox(false);
    setIsExpanded(false);
  }

  function handleTrySample() {
    setErrorMsg(null);
    const profile = analyzeCvText(SAMPLE_CV_TEXT, 'Sample-CV-DataAI.pdf', 1, 12);
    onProfileReady(profile);
    setShowPasteBox(false);
    setIsExpanded(false);
  }

  function handleKeywordsChange(raw: string) {
    setKeywordInput(raw);
    const parsed = raw
      .split(/[,;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    onInterestChange({ ...interestProfile, keywords: parsed });
  }

  function handleToggleInterestDomain(domainId: string) {
    const exists = interestProfile.domains.includes(domainId);
    const domains = exists
      ? interestProfile.domains.filter((d) => d !== domainId)
      : [...interestProfile.domains, domainId];
    onInterestChange({ ...interestProfile, domains });
  }

  function handleOrientationChange(orientation: MatchOrientation) {
    onInterestChange({ ...interestProfile, orientation });
  }

  function handleClearInterests() {
    setKeywordInput('');
    onInterestChange({ domains: [], keywords: [], orientation: 'balanced' });
  }

  const ieltsQuickValue =
    cvProfile?.estimatedIelts !== null && cvProfile?.estimatedIelts !== undefined
      ? cvProfile.estimatedIelts >= 7.0
        ? '7.0'
        : cvProfile.estimatedIelts >= 6.5
        ? '6.5'
        : '6.0'
      : null;

  const hasInterests =
    interestProfile.domains.length > 0 || interestProfile.keywords.length > 0;

  const orientationOptions: Array<{ id: MatchOrientation; label: string }> = [
    { id: 'balanced', label: copy.orientationBalanced },
    { id: 'cv_first', label: copy.orientationCvFirst },
    { id: 'pivot', label: copy.orientationPivot }
  ];

  const interestControls = (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 space-y-2.5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-bold text-[var(--fg)]">{copy.interestTitle}</span>
            <span className="hidden sm:inline text-xs text-[var(--fg-muted)] ml-2">
              {copy.interestSubtitle}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-semibold text-[var(--fg-muted)]">
            {copy.orientationLabel}
          </span>
          <div className="inline-flex p-0.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
            {orientationOptions.map((opt) => {
              const active = interestProfile.orientation === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleOrientationChange(opt.id)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {hasInterests && (
            <button
              type="button"
              onClick={handleClearInterests}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[var(--fg-muted)] hover:text-[var(--danger)] cursor-pointer"
              title={copy.interestClear}
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>{copy.interestClear}</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <input
          type="text"
          value={keywordInput}
          onChange={(e) => handleKeywordsChange(e.target.value)}
          aria-label={copy.interestKeywordsLabel}
          placeholder={copy.interestKeywordsPlaceholder}
          className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] placeholder:text-[var(--placeholder)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
        />

        <button
          type="button"
          onClick={() => setShowInterestDomains((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer shrink-0 ${
            showInterestDomains || interestProfile.domains.length > 0
              ? 'border-[var(--primary)] bg-[var(--bg-hero)] text-[var(--primary)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)]'
          }`}
        >
          <span>
            {copy.interestDomainsToggle}
            {interestProfile.domains.length > 0 ? ` (${interestProfile.domains.length})` : ''}
          </span>
          {showInterestDomains ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {showInterestDomains && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {SKILL_TAXONOMY.map((s) => {
            const active = interestProfile.domains.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleToggleInterestDomain(s.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]'
                    : 'bg-[var(--surface)] text-[var(--fg)] border-[var(--border)] hover:border-[var(--primary)]'
                }`}
              >
                {getSkillLabel(s.id, lang)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-label={copy.cvTitle}
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className={`card-surface rounded-2xl px-4 py-3 space-y-2.5 transition-colors ${
        isDragging ? 'border-2 border-dashed border-[var(--primary)] bg-[var(--bg-hero)]' : ''
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!cvProfile ? (
        <>
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg badge-primary flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xs sm:text-sm font-bold text-[var(--fg)]">{copy.cvTitle}</h2>
                  <span className="inline-flex items-center gap-1 badge-success px-2 py-0.5 rounded-full text-[11px] font-semibold">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    Zero Upload
                  </span>
                  {hasInterests && !isInputOpen && (
                    <span className="badge-primary px-2 py-0.5 rounded-full text-[11px] font-semibold">
                      {interestProfile.domains.length + interestProfile.keywords.length}{' '}
                      {lang === 'id' ? 'Minat Aktif' : 'Active Interests'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--fg-muted)] truncate">{copy.cvSubtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowPasteBox((v) => !v);
                  if (!isInputOpen) setIsInputOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                  showPasteBox
                    ? 'border-[var(--primary)] bg-[var(--bg-hero)] text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)]'
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>{copy.cvPasteBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleTrySample}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--primary)] hover:border-[var(--primary)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.cvSampleBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsInputOpen((v) => !v)}
                aria-expanded={isInputOpen}
                aria-label={isInputOpen ? copy.cvToggleClose : copy.cvToggleOpen}
                title={isInputOpen ? copy.cvToggleClose : copy.cvToggleOpen}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              >
                <span className="hidden sm:inline">
                  {isInputOpen ? copy.cvToggleClose : copy.cvToggleOpen}
                </span>
                {isInputOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Dropzone + Interest Input Box */}
          {(isInputOpen || isDragging) && (
            <div className="space-y-2.5">
              <div
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`rounded-xl border-2 border-dashed px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-2.5 text-center transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                  isDragging
                    ? 'border-[var(--primary)] bg-[var(--bg-hero)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--primary)] hover:bg-[var(--bg-hero)]/50'
                }`}
              >
                <Upload className="w-4 h-4 text-[var(--primary)] shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-medium text-[var(--fg)]">
                  {isParsing
                    ? copy.cvAnalyzing
                    : isDragging
                    ? copy.cvDropActive
                    : copy.cvDropCta}
                </span>
              </div>

              {showPasteBox && (
                <div className="space-y-2 pt-0.5">
                  <textarea
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    rows={4}
                    placeholder={copy.cvPastePlaceholder}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] placeholder:text-[var(--placeholder)] p-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleAnalyzePasted}
                      disabled={pastedText.trim().length < 20}
                      className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-fg)] disabled:opacity-50 hover:opacity-90 transition cursor-pointer"
                    >
                      {copy.cvAnalyzeTextBtn}
                    </button>
                  </div>
                </div>
              )}

              {interestControls}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2.5">
          {isDragging && (
            <div className="rounded-xl border-2 border-dashed border-[var(--primary)] bg-[var(--bg-hero)] px-4 py-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[var(--primary)]">
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copy.cvDropActive}</span>
            </div>
          )}

          {/* Compact Active CV Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-bold text-[var(--fg)] truncate max-w-[200px]">
                {cvProfile.fileName}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--success)] tabular-nums">
                <Zap className="w-3 h-3" aria-hidden="true" />
                {cvProfile.parseTimeMs}ms
              </span>
              {cvProfile.topDomains.slice(0, 3).map((d) => (
                <span
                  key={d.skillId}
                  className="badge-primary px-2 py-0.5 rounded-full text-[11px] font-semibold"
                >
                  {getSkillLabel(d.skillId, lang)}
                </span>
              ))}
              {cvProfile.ieltsScore !== null && (
                <span className="badge-success px-2 py-0.5 rounded text-[11px] font-semibold">
                  IELTS {cvProfile.ieltsScore}
                </span>
              )}
              {cvProfile.toeflScore !== null && (
                <span className="badge-success px-2 py-0.5 rounded text-[11px] font-semibold">
                  TOEFL {cvProfile.toeflScore}
                </span>
              )}
              {cvProfile.gpaScore !== null && (
                <span className="badge-muted px-2 py-0.5 rounded text-[11px] font-semibold">
                  GPA {cvProfile.gpaScore.toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {ieltsQuickValue && (
                <button
                  type="button"
                  onClick={() => onApplyIelts(ieltsQuickValue)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--primary)] text-[var(--primary)] bg-[var(--bg-hero)] hover:opacity-90 transition cursor-pointer"
                >
                  {copy.cvApplyIelts} {ieltsQuickValue}
                </button>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                <span>{copy.cvReplaceBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer"
              >
                <span>{isExpanded ? copy.cvHideSummary : copy.cvShowSummary}</span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  onProfileReady(null);
                  setIsInputOpen(true);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold badge-danger hover:opacity-90 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.cvClear}</span>
              </button>
            </div>
          </div>

          {/* Interest & Orientation always accessible below active CV */}
          {interestControls}

          {/* Expandable Detailed Breakdown */}
          {isExpanded && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
              <div className="md:col-span-5 space-y-1">
                <div className="font-semibold text-[var(--fg-muted)]">{copy.cvDetectedDomains}</div>
                <div className="flex flex-wrap gap-1.5">
                  {cvProfile.topDomains.length > 0 ? (
                    cvProfile.topDomains.map((d) => (
                      <span
                        key={d.skillId}
                        className="badge-primary px-2 py-0.5 rounded-full font-semibold"
                      >
                        {getSkillLabel(d.skillId, lang)}
                      </span>
                    ))
                  ) : (
                    <span className="text-[var(--fg-muted)]">{copy.cvNotDetected}</span>
                  )}
                </div>
              </div>

              <div className="md:col-span-4 space-y-1">
                <div className="font-semibold text-[var(--fg-muted)]">{copy.cvDetectedKeywords}</div>
                <div className="flex flex-wrap gap-1">
                  {cvProfile.detectedKeywords.slice(0, 10).map((kw) => (
                    <span key={kw} className="badge-muted px-2 py-0.5 rounded text-xs">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:col-span-3 space-y-1">
                <div className="font-semibold text-[var(--fg-muted)]">
                  {copy.cvDetectedEnglish} &amp; {copy.cvDetectedGpa}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {cvProfile.degreeDetected && (
                    <span className="badge-muted px-2 py-0.5 rounded font-medium">
                      {cvProfile.degreeDetected}
                    </span>
                  )}
                  {cvProfile.yearsExperience !== null && (
                    <span className="badge-muted px-2 py-0.5 rounded font-medium">
                      {cvProfile.yearsExperience}+ yrs exp
                    </span>
                  )}
                  {cvProfile.pages && (
                    <span className="text-[var(--fg-muted)]">
                      {cvProfile.pages} {copy.cvPages}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="badge-danger rounded-xl px-3.5 py-2 text-xs font-medium">{errorMsg}</div>
      )}
    </section>
  );
}
