import type { ProgramItem } from '../types';

const AGGREGATOR_HOSTS = new Set([
  'daad.de',
  'www2.daad.de',
  'opintopolku.fi',
  'studyinfo.fi'
]);

/**
 * Extracts a clean display hostname (without leading `www.`) from a URL.
 */
export function getDisplayDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

/**
 * Builds a targeted official-page rescue search URL in case a deep university
 * course page moves or returns 404 between monthly dataset syncs.
 */
export function buildFallbackSearchUrl(
  program: Pick<ProgramItem, 'university' | 'course' | 'url'>
): string {
  const domain = getDisplayDomain(program.url);
  const useSiteFilter = domain && !AGGREGATOR_HOSTS.has(domain.toLowerCase());
  const cleanCourse = program.course.replace(/\([^)]*\)/g, '').trim();
  const query = useSiteFilter
    ? `site:${domain} "${cleanCourse}" master admission`
    : `"${program.university}" "${cleanCourse}" master admission`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
