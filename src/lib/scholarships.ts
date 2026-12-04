import type { ProgramItem } from '../types';

export interface ScholarshipLink {
  name: string;
  url: string;
}

const SCHOLARSHIP_DIRECTORY: Array<{ pattern: RegExp; name: string; url: string }> = [
  { pattern: /\b(erasmus\s*mundus|emjm)\b/i, name: 'Erasmus Mundus (EMJM)', url: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en' },
  { pattern: /\bchevening\b/i, name: 'Chevening Scholarship', url: 'https://www.chevening.org/apply/' },
  { pattern: /\blpdp\b/i, name: 'LPDP Indonesia', url: 'https://beasiswalpdp.kemenkeu.go.id/' },
  { pattern: /\bgates\s*cambridge\b/i, name: 'Gates Cambridge', url: 'https://www.gatescambridge.org/apply/' },
  { pattern: /\bgreat\s*scholarship/i, name: 'GREAT Scholarships (UK)', url: 'https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships' },
  { pattern: /\bswedish\s*institute\b/i, name: 'Swedish Institute (SI)', url: 'https://si.se/en/apply/scholarships/swedish-institute-scholarships-for-global-professionals/' },
  { pattern: /\bdaad\b/i, name: 'DAAD Scholarships', url: 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/' },
  { pattern: /\bmext\b/i, name: 'MEXT Scholarship (Japan)', url: 'https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/' },
  { pattern: /\b(gks|kgsp|global\s*korea)\b/i, name: 'GKS / KGSP (Korea)', url: 'https://www.studyinkorea.go.kr/ko/scholarship/Gks1Notice.do' },
  { pattern: /\bstipendium\s*hungaricum\b/i, name: 'Stipendium Hungaricum', url: 'https://stipendiumhungaricum.hu/apply/' },
  { pattern: /\beiffel\b/i, name: 'France Excellence Eiffel', url: 'https://www.campusfrance.org/en/france-excellence-eiffel-scholarship-program' },
  { pattern: /\bfulbright\b/i, name: 'Fulbright Program', url: 'https://foreign.fulbrightonline.org/' },
  { pattern: /\baustralia\s*awards\b/i, name: 'Australia Awards', url: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships' },
  { pattern: /\b(csc|chinese\s*government)\b/i, name: 'CSC Scholarship (China)', url: 'https://www.campuschina.org/' },
  { pattern: /\bswiss\s*(government|excellence)\b/i, name: 'Swiss Government Excellence', url: 'https://www.sbfi.admin.ch/sbfi/en/home/education/scholarships-and-grants/swiss-government-excellence-scholarships.html' },
  { pattern: /\b(turkiye|türkiye)\s*burslar/i, name: 'Türkiye Bursları', url: 'https://www.turkiyeburslari.gov.tr/' },
  { pattern: /\bfinland\s*scholarship|studyinfo\.fi/i, name: 'Finland Scholarships (Studyinfo)', url: 'https://www.studyinfinland.fi/scholarships' },
  { pattern: /\bknight[- ]hennessy\b/i, name: 'Knight-Hennessy Scholars', url: 'https://knight-hennessy.stanford.edu/' },
  { pattern: /\b(nl\s*scholarship|holland\s*scholarship|orange\s*knowledge)\b/i, name: 'NL Scholarship (Netherlands)', url: 'https://www.studyinnl.org/finances/nl-scholarship' },
  { pattern: /\b(maeci|invest\s*your\s*talent|dsu)\b/i, name: 'Italy MAECI / DSU', url: 'https://studyinitaly.esteri.it/' },
  { pattern: /\b(kth\s*scholarship)\b/i, name: 'KTH Scholarship', url: 'https://www.kth.se/en/studies/master/general/scholarships' },
  { pattern: /\b(chalmers|ipoet)\b/i, name: 'Chalmers IPOET Scholarship', url: 'https://www.chalmers.se/en/education/fees-and-scholarships/scholarships/' },
  { pattern: /\b(lund\s*global)\b/i, name: 'Lund University Global Scholarship', url: 'https://www.lunduniversity.lu.se/admissions/bachelors-and-masters-studies/scholarships-and-awards' },
  { pattern: /\b(norhed|norpart)\b/i, name: 'NORHED / NORPART', url: 'https://hkdir.no/en/grants-and-open-calls' },
  { pattern: /\b(deepmind)\b/i, name: 'DeepMind Scholarships', url: 'https://deepmind.google/about/education/' },
  { pattern: /\b(weidenfeld[- ]hoffmann)\b/i, name: 'Weidenfeld-Hoffmann', url: 'https://www.whtrust.org/scholarships' }
];

export function getScholarshipLinks(item: ProgramItem): ScholarshipLink[] {
  const hay = `${item.waiverNoteEn} ${item.waiverNote} ${item.source}`;
  const found: ScholarshipLink[] = [];
  for (const entry of SCHOLARSHIP_DIRECTORY) {
    if (entry.pattern.test(hay)) {
      found.push({ name: entry.name, url: entry.url });
    }
  }
  return found;
}
