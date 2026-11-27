import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_PROGRAMS } from './curated-global.mjs';
import { checkUrlStatus, classifyResult } from './verify-links.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');

// Canonical 14 skill domains for automatic classification of synced API courses
const SKILL_RULES = [
  {
    id: 'Data Science & AI',
    patterns: [
      'data science', 'artificial intelligence', 'machine learning', 'deep learning',
      'data engineering', 'big data', 'analytics', 'computer vision', 'nlp',
      'natural language', 'neural', 'intelligent systems', 'cognitive', 'bioinformatics',
      'computational', 'statistics', 'econometrics', 'predictive', 'autonomous'
    ]
  },
  {
    id: 'Computer Science',
    patterns: [
      'computer science', 'software engineering', 'informatics', 'computing',
      'distributed systems', 'cloud', 'algorithms', 'web engineering', 'embedded',
      'information technology', 'information systems', 'digital media', 'robotics'
    ]
  },
  {
    id: 'Cybersecurity',
    patterns: [
      'cybersecurity', 'cyber security', 'information security', 'network security',
      'cryptography', 'forensics', 'infosec', 'privacy', 'resilient systems', 'security'
    ]
  },
  {
    id: 'Business & Finance',
    patterns: [
      'business', 'finance', 'management', 'mba', 'economics', 'accounting',
      'marketing', 'entrepreneurship', 'supply chain', 'logistics', 'fintech',
      'actuarial', 'financial', 'commerce', 'strategy', 'innovation management'
    ]
  },
  {
    id: 'Renewable Energy',
    patterns: [
      'renewable energy', 'wind energy', 'solar', 'photovoltaic', 'hydropower',
      'power engineering', 'energy systems', 'electrical power', 'smart grid',
      'hydrogen', 'energy transition', 'sustainable energy', 'clean energy', 'energy'
    ]
  },
  {
    id: 'Sustainability',
    patterns: [
      'sustainability', 'sustainable', 'climate', 'environment', 'environmental',
      'ecology', 'forestry', 'circular economy', 'green deal', 'conservation',
      'water resources', 'biodiversity', 'earth science', 'hydrology'
    ]
  },
  {
    id: 'Engineering',
    patterns: [
      'engineering', 'mechanical', 'electrical', 'mechatronics', 'civil',
      'chemical engineering', 'materials science', 'aerospace', 'automotive',
      'industrial', 'manufacturing', 'process engineering', 'telecommunications'
    ]
  },
  {
    id: 'Biotechnology',
    patterns: [
      'biotechnology', 'molecular', 'bioscience', 'biochemistry', 'genetics',
      'genomics', 'microbiology', 'life sciences', 'bioengineering', 'biomolecular',
      'neuroscience', 'biomedical', 'cell biology', 'plant science'
    ]
  },
  {
    id: 'Healthcare & Medicine',
    patterns: [
      'public health', 'medicine', 'medical', 'epidemiology', 'pharmacy',
      'pharmacology', 'nursing', 'global health', 'healthcare', 'clinical',
      'toxicology', 'nutrition', 'immunology', 'health'
    ]
  },
  {
    id: 'Public Policy & Law',
    patterns: [
      'public policy', 'policy', 'governance', 'international relations', 'law',
      'legal', 'human rights', 'political', 'diplomacy', 'development studies',
      'european studies', 'public administration', 'global affairs', 'regulatory'
    ]
  },
  {
    id: 'UI/UX & Design',
    patterns: [
      'interaction design', 'user experience', 'ui/ux', 'human-computer', 'hci',
      'industrial design', 'product design', 'graphic', 'visual communication',
      'media design', 'game design', 'design'
    ]
  },
  {
    id: 'Architecture & Urban',
    patterns: [
      'architecture', 'urban', 'urbanism', 'spatial planning', 'landscape',
      'city', 'regional planning', 'smart cities', 'building', 'structural'
    ]
  },
  {
    id: 'Education & Social',
    patterns: [
      'education', 'teaching', 'pedagogy', 'tesol', 'linguistics', 'sociology',
      'psychology', 'anthropology', 'cultural', 'media studies', 'communication',
      'social work', 'philosophy', 'history'
    ]
  },
  {
    id: 'Natural Sciences & Math',
    patterns: [
      'mathematics', 'physics', 'chemistry', 'quantum', 'optics', 'photonics',
      'astronomy', 'geoscience', 'geology', 'marine', 'applied math'
    ]
  }
];

const DIRECT_FREE_GERMAN_UNIS = [
  'rwth aachen',
  'heidelberg university',
  'ruprecht-karls-universität heidelberg',
  'university of freiburg',
  'albert-ludwigs-universität freiburg',
  'university of bonn',
  'rheinische friedrich-wilhelms-universität bonn',
  'karlsruhe institute of technology',
  'friedrich-alexander-universität erlangen-nürnberg',
  'fau erlangen'
];

function inferApplicationFee(p) {
  if (
    p.applicationFeeType &&
    p.applicationFeeDisplay &&
    p.applicationFeeNote &&
    p.applicationFeeNoteEn
  ) {
    return p;
  }

  if (p.source === 'Studyinfo.fi Official API') {
    return {
      ...p,
      applicationFeeType: 'paid',
      applicationFeeDisplay: '€100 (Studyinfo.fi non-EU)',
      applicationFeeNote:
        'Pelamar non-EU/EEA dikenakan biaya pendaftaran nasional €100 per periode di Studyinfo.fi (berlaku untuk semua pilihan kampus Finlandia pada intake tersebut).',
      applicationFeeNoteEn:
        'Non-EU/EEA applicants pay a one-time €100 national application fee on Studyinfo.fi covering all Finnish choices in that intake term.'
    };
  }

  if (p.source === 'DAAD Official API') {
    const uniLower = (p.university || '').toLowerCase();
    const isDirectFree = DIRECT_FREE_GERMAN_UNIS.some((u) => uniLower.includes(u));
    if (isDirectFree) {
      return {
        ...p,
        applicationFeeType: 'free',
        applicationFeeDisplay: '€0 (Portal Langsung)',
        applicationFeeNote:
          'Kampus negeri ini umumnya menerima pendaftaran langsung melalui portal universitas tanpa biaya pendaftaran (€0). Tetap cek detail jalur di halaman DAAD/kampus.',
        applicationFeeNoteEn:
          'This public university typically accepts direct portal applications with €0 application fee. Verify specific track details on DAAD/university portal.'
      };
    }
    return {
      ...p,
      applicationFeeType: 'varies',
      applicationFeeDisplay: '€0 (Direct) / €75 (Uni-Assist)',
      applicationFeeNote:
        'Tergantung mekanisme kampus: gratis (€0) jika mendaftar via portal langsung universitas, atau €75 jika kampus mewajibkan verifikasi lewat Uni-Assist.',
      applicationFeeNoteEn:
        'Depends on university route: €0 via direct university portal, or €75 if the programme requires Uni-Assist evaluation.'
    };
  }

  return {
    ...p,
    applicationFeeType: 'varies',
    applicationFeeDisplay: 'Cek Portal Resmi',
    applicationFeeNote: 'Periksa rincian biaya pendaftaran di portal resmi universitas.',
    applicationFeeNoteEn: 'Check application fee details on the official university portal.'
  };
}

function classifySkills(courseName = '', subject = '') {
  const haystack = `${courseName} ${subject}`.toLowerCase();
  const matched = [];
  for (const rule of SKILL_RULES) {
    if (rule.patterns.some((kw) => haystack.includes(kw))) {
      matched.push(rule.id);
    }
  }
  if (matched.length === 0) {
    matched.push('Natural Sciences & Math');
  }
  return matched.slice(0, 4);
}

function normalizeKey(university, course) {
  return `${university}__${course}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function fetchJsonWithRetry(url, retries = 2) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Waivrio-DataSync/1.0 (+https://github.com/waivrio)'
        }
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr;
}

function parseDaadDuration(str = '') {
  const s = String(str).toLowerCase();
  const semMatch = s.match(/(\d+)\s*semester/);
  if (semMatch) {
    const sems = parseInt(semMatch[1], 10);
    const months = sems * 6;
    return { months, label: `${months} Months (${sems} Sem)` };
  }
  const monthMatch = s.match(/(\d+)\s*month/);
  if (monthMatch) {
    const months = parseInt(monthMatch[1], 10);
    return { months, label: `${months} Months` };
  }
  const yearMatch = s.match(/(\d+(?:\.\d+)?)\s*year/);
  if (yearMatch) {
    const months = Math.round(parseFloat(yearMatch[1]) * 12);
    return { months, label: `${months} Months` };
  }
  return { months: 24, label: '24 Months (4 Sem)' };
}

function parseDaadTuition(tuitionRaw) {
  if (!tuitionRaw) {
    return {
      fundingType: 'free_tuition',
      isFreeWaiver: true,
      effectiveCostUsd: 0,
      costDisplay: '€0 (Tuition-Free Public)',
      normalTuition: '€0 (only semester contrib. ~€150–€350)'
    };
  }
  const lower = String(tuitionRaw).toLowerCase().trim();
  if (lower === 'no tuition fees' || lower === 'none' || lower === 'free' || lower.startsWith('no ')) {
    return {
      fundingType: 'free_tuition',
      isFreeWaiver: true,
      effectiveCostUsd: 0,
      costDisplay: '€0 (Tuition-Free)',
      normalTuition: 'No tuition fees (semester admin fee only)'
    };
  }
  if (lower === 'varied' || lower.includes('waiv')) {
    return {
      fundingType: 'partial_waiver',
      isFreeWaiver: false,
      effectiveCostUsd: 3000,
      costDisplay: 'Varied / Check DAAD',
      normalTuition: String(tuitionRaw)
    };
  }
  const numMatch = lower.replace(/[.,\s]/g, '').match(/(\d{3,6})/);
  const parsed = numMatch ? parseInt(numMatch[1], 10) : 3000;
  // Standard Baden-Wuerttemberg 1,500 EUR/sem has DAAD/state waivers available
  if (parsed <= 1600) {
    return {
      fundingType: 'partial_waiver',
      isFreeWaiver: false,
      effectiveCostUsd: Math.round(parsed * 2 * 1.08),
      costDisplay: `${tuitionRaw} (DAAD Waivable)`,
      normalTuition: String(tuitionRaw)
    };
  }
  return {
    fundingType: 'paid',
    isFreeWaiver: false,
    effectiveCostUsd: Math.round(parsed * 1.08),
    costDisplay: String(tuitionRaw),
    normalTuition: String(tuitionRaw)
  };
}

function parseEnglishReq(levelStr) {
  if (!levelStr) {
    return {
      ieltsMin: 6.5,
      toeflMin: 88,
      englishNote: 'Umumnya IELTS 6.0–6.5 / TOEFL iBT 88 (cek syarat detail di halaman DAAD)',
      englishNoteEn: 'Typically IELTS 6.0–6.5 / TOEFL iBT 88 (verify exact band on DAAD)'
    };
  }
  const text = String(levelStr);
  const ieltsMatch = text.match(/ielts[^0-9]*(\d(?:\.\d)?)/i);
  const toeflMatch = text.match(/toefl[^0-9]*(\d{2,3})/i);
  const ieltsMin = ieltsMatch ? parseFloat(ieltsMatch[1]) : 6.5;
  const toeflMin = toeflMatch ? parseInt(toeflMatch[1], 10) : 88;
  return {
    ieltsMin: Math.min(8.5, Math.max(5.0, ieltsMin)),
    toeflMin: Math.min(120, Math.max(60, toeflMin)),
    englishNote: text.slice(0, 140),
    englishNoteEn: text.slice(0, 140)
  };
}

async function syncDaadGermany() {
  console.log('[DAAD] Fetching English-taught Master programmes in Germany...');
  const base = 'https://www2.daad.de/deutschland/studienangebote/international-programmes/api/solr/en/search.json';
  const limit = 100;
  const first = await fetchJsonWithRetry(`${base}?degree[]=2&lang[]=2&limit=${limit}&offset=0`);
  const total = first.numResults || 0;
  console.log(`[DAAD] Total programs reported: ${total}`);

  const rawCourses = [...(first.courses || [])];
  const offsets = [];
  for (let offset = limit; offset < total; offset += limit) {
    offsets.push(offset);
  }

  // Fetch in batches of 4 to be polite and fast
  for (let i = 0; i < offsets.length; i += 4) {
    const batch = offsets.slice(i, i + 4);
    const pages = await Promise.all(
      batch.map((off) =>
        fetchJsonWithRetry(`${base}?degree[]=2&lang[]=2&limit=${limit}&offset=${off}`).catch((err) => {
          console.warn(`[DAAD] Offset ${off} skipped: ${err.message}`);
          return { courses: [] };
        })
      )
    );
    for (const p of pages) {
      if (Array.isArray(p.courses)) rawCourses.push(...p.courses);
    }
  }

  return rawCourses
    .filter((c) => c && c.courseName && c.academy)
    .map((c) => {
      const dur = parseDaadDuration(c.programmeDuration);
      const fee = parseDaadTuition(c.tuitionFees);
      const eng = parseEnglishReq(c.languageLevelEnglish);
      const subject = c.subject || '';
      const skills = classifySkills(c.courseName, subject);
      const url = c.link?.startsWith('http')
        ? c.link
        : `https://www2.daad.de${c.link || '/deutschland/studienangebote/international-programmes/en/'}`;

      return {
        id: `daad-${c.id}`,
        country: 'Jerman',
        countryEn: 'Germany',
        city: c.city || 'Germany',
        region: 'Europe',
        university: c.academy,
        qsRank: null,
        course: c.courseName,
        degree: 'Master',
        skills,
        durationMonths: dur.months,
        durationLabel: dur.label,
        fundingType: fee.fundingType,
        isFreeWaiver: fee.isFreeWaiver,
        effectiveCostUsd: fee.effectiveCostUsd,
        costDisplay: fee.costDisplay,
        waiverNote: fee.isFreeWaiver
          ? 'Bebas biaya kuliah universitas negeri Jerman (atau eligible DAAD scholarship). Cek kontribusi semester (~€150–€350).'
          : `Info biaya DAAD: ${fee.normalTuition}. Tersedia peluang beasiswa DAAD/Deutschlandstipendium.`,
        waiverNoteEn: fee.isFreeWaiver
          ? 'Tuition-free German public university track (or DAAD-eligible). Standard semester contribution (~€150–€350) applies.'
          : `DAAD tuition info: ${fee.normalTuition}. Check DAAD/Deutschlandstipendium scholarships.`,
        normalTuition: fee.normalTuition,
        ieltsMin: eng.ieltsMin,
        toeflMin: eng.toeflMin,
        englishNote: eng.englishNote,
        englishNoteEn: eng.englishNoteEn,
        gpaMin: 2.8,
        academicReq: subject
          ? `Bidang: ${subject}. S1 relevan, transkrip, CV & surat motivasi.`
          : 'S1 relevan, transkrip akademik, CV & surat motivasi.',
        academicReqEn: subject
          ? `Subject: ${subject}. Relevant Bachelor degree, transcript, CV & motivation letter.`
          : 'Relevant Bachelor degree, academic transcript, CV & motivation letter.',
        intake: c.applicationDeadline || c.beginning || 'Winter / Summer semester',
        url,
        source: 'DAAD Official API'
      };
    });
}

async function syncStudyinfoFinland() {
  console.log('[Studyinfo.fi] Fetching English Master programmes in Finland...');
  const base = 'https://opintopolku.fi/konfo-backend/external/search/toteutukset-koulutuksittain';
  const size = 100;
  const maxFetch = 500;
  const results = [];

  for (let from = 0; from < maxFetch; from += size) {
    try {
      const data = await fetchJsonWithRetry(`${base}?keyword=Master&size=${size}&from=${from}`);
      const hits = data?.hits || [];
      if (hits.length === 0) break;

      for (const h of hits) {
        const titleEn = h?.nimi?.en;
        const impl = Array.isArray(h?.toteutukset) ? h.toteutukset[0] : null;
        const uniEn = impl?.oppilaitosNimi?.en || impl?.oppilaitosNimi?.fi;
        if (!titleEn || !uniEn) continue;
        // Skip clearly non-Master hits
        const lowerTitle = titleEn.toLowerCase();
        if (lowerTitle.includes('bachelor') && !lowerTitle.includes('master')) continue;

        const degreeEn =
          h?.tutkintonimikkeet?.[0]?.nimi?.en ||
          (lowerTitle.includes('technology') ? 'M.Sc. (Tech)' : 'Master');
        const cityObj = impl?.kunnat?.[0]?.nimi;
        const city = cityObj?.en || cityObj?.fi || 'Finland';
        const skills = classifySkills(titleEn, degreeEn);

        results.push({
          id: `fi-${String(h.oid).replace(/[^a-zA-Z0-9]/g, '').slice(-14)}`,
          country: 'Finlandia',
          countryEn: 'Finland',
          city,
          region: 'Europe',
          university: uniEn,
          qsRank: null,
          course: titleEn,
          degree: degreeEn.length > 18 ? 'Master' : degreeEn,
          skills,
          durationMonths: 24,
          durationLabel: '24 Months (120 ECTS)',
          fundingType: 'full_waiver',
          isFreeWaiver: true,
          effectiveCostUsd: 0,
          costDisplay: '€0 (EU) / 50–100% Waiver',
          waiverNote: 'Universitas Finlandia menyediakan Tuition Fee Waivers (50%–100%) & Finland Scholarship saat pendaftaran.',
          waiverNoteEn: 'Finnish universities offer 50%–100% tuition fee waivers & Finland Scholarships at admission.',
          normalTuition: '€8,000–€18,000/yr (50–100% waiver available)',
          ieltsMin: 6.5,
          toeflMin: 92,
          englishNote: 'IELTS 6.5 / TOEFL iBT 92 (standar Studyinfo.fi)',
          englishNoteEn: 'IELTS 6.5 / TOEFL iBT 92 (Studyinfo.fi standard)',
          gpaMin: 3.0,
          academicReq: 'S1 relevan (180+ ECTS), Transkrip, Motivation Letter & CV via Studyinfo.fi.',
          academicReqEn: 'Relevant Bachelor degree (180+ ECTS), Transcript, Motivation Letter & CV via Studyinfo.fi.',
          intake: 'September — Application Jan (Joint Application)',
          url: `https://opintopolku.fi/konfo/en/koulutus/${h.oid}`,
          source: 'Studyinfo.fi Official API'
        });
      }
      if (hits.length < size) break;
    } catch (err) {
      console.warn(`[Studyinfo.fi] Batch from=${from} failed: ${err.message}`);
      break;
    }
  }
  console.log(`[Studyinfo.fi] Mapped ${results.length} Master programmes.`);
  return results;
}

async function syncHipoUniversities() {
  console.log('[Hipo] Fetching world_universities_and_domains.json...');
  const url = 'https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json';
  const list = await fetchJsonWithRetry(url);
  if (!Array.isArray(list)) throw new Error('Unexpected Hipo JSON format');

  // Compact tuple format: [name, country, alpha2, domain, webPage]
  const seen = new Set();
  const items = [];
  for (const u of list) {
    if (!u?.name || !u?.country) continue;
    const key = `${u.name.toLowerCase()}|${u.country.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push([
      u.name,
      u.country,
      u.alpha_two_code || '',
      Array.isArray(u.domains) && u.domains[0] ? u.domains[0] : '',
      Array.isArray(u.web_pages) && u.web_pages[0] ? u.web_pages[0] : ''
    ]);
  }
  items.sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
  console.log(`[Hipo] Compacted ${items.length} unique world universities.`);
  return items;
}

async function verifyCuratedLinks(programs) {
  console.log('[Verify] Checking curated & Erasmus Mundus URLs...');
  const results = [];
  const concurrency = 10;
  let idx = 0;
  const runWorker = async () => {
    while (idx < programs.length) {
      const i = idx++;
      const p = programs[i];
      const res = await checkUrlStatus(p.url);
      const kind = classifyResult(res);
      if (kind === 'BROKEN' && (res.status === 404 || res.status === 410)) {
        let fallbackUrl = p.url;
        try {
          const origin = new URL(p.url).origin + '/';
          const rootCheck = await checkUrlStatus(origin);
          if (rootCheck.status && rootCheck.status >= 200 && rootCheck.status < 400) {
            fallbackUrl = origin;
          }
        } catch {
          // ignore malformed URL
        }
        console.warn(`[Verify] ${res.status} on ${p.id} (${p.url}) -> fallback to ${fallbackUrl}`);
        results[i] = { ...p, url: fallbackUrl };
      } else {
        results[i] = p;
      }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, runWorker));
  return results;
}

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const verifyLinksFlag = process.argv.includes('--verify-links');

  let existingPrograms = [];
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, 'programs.json'), 'utf8');
    existingPrograms = JSON.parse(raw).programs || [];
  } catch {
    // first-time sync
  }

  const [daadResult, finlandResult, hipoResult] = await Promise.allSettled([
    syncDaadGermany(),
    syncStudyinfoFinland(),
    syncHipoUniversities()
  ]);

  let daadPrograms = daadResult.status === 'fulfilled' ? daadResult.value : [];
  if (daadResult.status === 'rejected' || daadPrograms.length === 0) {
    console.warn('[DAAD] Failed or empty, preserving cached DAAD entries:', daadResult.reason?.message || 'empty');
    daadPrograms = existingPrograms.filter((p) => p.source === 'DAAD Official API');
  }

  let finlandPrograms = finlandResult.status === 'fulfilled' ? finlandResult.value : [];
  if (finlandResult.status === 'rejected' || finlandPrograms.length === 0) {
    console.warn('[Studyinfo.fi] Failed or empty, preserving cached Studyinfo entries:', finlandResult.reason?.message || 'empty');
    finlandPrograms = existingPrograms.filter((p) => p.source === 'Studyinfo.fi Official API');
  }

  const curatedList = verifyLinksFlag ? await verifyCuratedLinks(CURATED_PROGRAMS) : CURATED_PROGRAMS;

  // Merge & deduplicate: Curated Global > Studyinfo > DAAD
  const merged = [];
  const seenKeys = new Set();

  const addPrograms = (arr) => {
    for (const p of arr) {
      const k = normalizeKey(p.university, p.course);
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      merged.push(inferApplicationFee(p));
    }
  };

  addPrograms(curatedList);
  addPrograms(finlandPrograms);
  addPrograms(daadPrograms);

  const countries = new Set(merged.map((p) => p.countryEn));
  const freeCount = merged.filter((p) => p.isFreeWaiver).length;
  const sourceCounts = {};
  for (const p of merged) {
    sourceCounts[p.source] = (sourceCounts[p.source] || 0) + 1;
  }

  const updatedAt = new Date().toISOString();
  const programsPayload = {
    updatedAt,
    totalCount: merged.length,
    freeWaiverCount: freeCount,
    countriesCount: countries.size,
    sources: sourceCounts,
    programs: merged
  };

  await fs.writeFile(
    path.join(DATA_DIR, 'programs.json'),
    JSON.stringify(programsPayload),
    'utf8'
  );

  if (hipoResult.status === 'fulfilled') {
    const uniPayload = {
      updatedAt,
      count: hipoResult.value.length,
      items: hipoResult.value
    };
    await fs.writeFile(
      path.join(DATA_DIR, 'universities.json'),
      JSON.stringify(uniPayload),
      'utf8'
    );
  } else {
    console.warn('[Hipo] Failed:', hipoResult.reason?.message);
  }

  console.log('=== SYNC COMPLETE ===');
  console.log(`Total programs: ${merged.length} | Free Waiver: ${freeCount} | Countries: ${countries.size}`);
  console.log('Sources:', sourceCounts);
}

main().catch((err) => {
  console.error('Sync fatal error:', err);
  process.exit(1);
});
