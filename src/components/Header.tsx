import {
  Bookmark, MessageSquarePlus, Newspaper,
  Globe2,
  GraduationCap,
  Languages,
  Moon,
  Sun
} from 'lucide-react';
import type { Lang } from '../types';
import { t } from '../lib/i18n';
import { WaivrioLogo } from './WaivrioLogo';

export type ActiveTab = 'explorer' | 'universities' | 'news' | 'saved';

interface HeaderProps {
  lang: Lang;
  onToggleLang: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenFeedback: () => void;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  totalProgramsCount: number;
  universitiesCount: number;
  savedCount: number;
}

export function Header({
  lang,
  onToggleLang,
  isDark,
  onToggleTheme,
  activeTab,
  onTabChange,
  totalProgramsCount,
  universitiesCount,
  savedCount,
  onOpenFeedback
}: HeaderProps) {
  const copy = t(lang);

  return (
    <header className="card-surface rounded-2xl px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
      {/* Brand */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <WaivrioLogo className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-[var(--fg)]">Waivrio</h1>
              <span className="badge-primary text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap tabular-nums">
                {totalProgramsCount.toLocaleString()} Master’s
              </span>
            </div>
            <p className="text-xs text-[var(--fg-muted)] truncate hidden sm:block">
              {copy.brandTagline}
            </p>
          </div>
        </div>

        {/* Mobile utility buttons */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] cursor-pointer"
            aria-label="Switch language"
          >
            <Languages className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span>{lang.toUpperCase()}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] cursor-pointer"
            aria-label={isDark ? copy.themeLight : copy.themeDark}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation Tabs + Desktop Utilities */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2">
        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => onTabChange('explorer')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
              activeTab === 'explorer'
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.tabExplorer}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                activeTab === 'explorer'
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
              }`}
            >
              {totalProgramsCount.toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('universities')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
              activeTab === 'universities'
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]'
            }`}
          >
            <Globe2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.tabUniversities}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                activeTab === 'universities'
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
              }`}
            >
              {universitiesCount > 0 ? universitiesCount.toLocaleString() : '10.2k+'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('news')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
              activeTab === 'news'
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]'
            }`}
          >
            <Newspaper className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'id' ? 'Berita' : 'News'}</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('saved')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
              activeTab === 'saved'
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)]'
            }`}
          >
            <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.tabSaved}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] tabular-nums ${
                activeTab === 'saved'
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
              }`}
            >
              {savedCount}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--fg)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <MessageSquarePlus className="w-4 h-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
            <span>{lang === 'id' ? 'Saran' : 'Feedback'}</span>
          </button>
        </nav>

        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            aria-label="Switch language between Indonesian and English"
          >
            <Languages className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span>{lang === 'id' ? 'ID / EN' : 'EN / ID'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--primary)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            aria-label={isDark ? copy.themeLight : copy.themeDark}
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
            )}
            <span>{isDark ? copy.themeLight : copy.themeDark}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
