import type { CvDomainMatch, CvProfile } from '../types';
import { SKILL_TAXONOMY } from './taxonomy';

// Precompiled word-boundary matcher for fast client-side CV interpretation
function countKeywordHits(textLower: string, keyword: string): number {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Allow flexible boundary for tokens with symbols like c++ or ui/ux
  const hasSymbol = /[^a-z0-9\s]/.test(keyword);
  const pattern = hasSymbol ? escaped : `\\b${escaped}\\b`;
  const re = new RegExp(pattern, 'g');
  const matches = textLower.match(re);
  return matches ? matches.length : 0;
}

function extractSkillsSection(text: string): string {
  const match = text.match(
    /(?:skills|technical skills|competencies|keahlian|kemampuan|expertise|tools|technologies)[\s:]*([\s\S]{0,1400})/i
  );
  return match ? match[1].toLowerCase() : '';
}

function extractEnglishScores(text: string): {
  ieltsScore: number | null;
  toeflScore: number | null;
  estimatedIelts: number | null;
} {
  let ieltsScore: number | null = null;
  let toeflScore: number | null = null;

  const ieltsRegex = /ielts(?:\s*(?:academic|general|score|band|overall|test))?[\s:=-]*([4-9](?:[.,][05])?)/gi;
  for (const m of text.matchAll(ieltsRegex)) {
    const val = parseFloat(m[1].replace(',', '.'));
    if (val >= 4.0 && val <= 9.0) {
      ieltsScore = ieltsScore ? Math.max(ieltsScore, val) : val;
    }
  }

  const toeflRegex = /toefl(?:\s*(?:ibt|score|total))?[\s:=-]*(\d{2,3})/gi;
  for (const m of text.matchAll(toeflRegex)) {
    const val = parseInt(m[1], 10);
    if (val >= 50 && val <= 120) {
      toeflScore = toeflScore ? Math.max(toeflScore, val) : val;
    }
  }

  // Approximate IELTS conversion if only TOEFL iBT is present
  let estimatedIelts = ieltsScore;
  if (estimatedIelts === null && toeflScore !== null) {
    if (toeflScore >= 110) estimatedIelts = 8.0;
    else if (toeflScore >= 102) estimatedIelts = 7.5;
    else if (toeflScore >= 94) estimatedIelts = 7.0;
    else if (toeflScore >= 79) estimatedIelts = 6.5;
    else if (toeflScore >= 60) estimatedIelts = 6.0;
    else estimatedIelts = 5.5;
  }

  return { ieltsScore, toeflScore, estimatedIelts };
}

function extractGpa(text: string): number | null {
  // Match IPK / GPA / CGPA patterns like "GPA: 3.72/4.0", "IPK 3,65", "CGPA 8.5/10"
  const gpaRegex = /(?:c?gpa|ipk)[\s:=-]*([0-9](?:[.,]\d{1,2})?)(?:\s*\/\s*(4(?:\.0+)?|10(?:\.0+)?|5(?:\.0+)?))?/gi;
  for (const m of text.matchAll(gpaRegex)) {
    const raw = parseFloat(m[1].replace(',', '.'));
    const scale = m[2] ? parseFloat(m[2]) : raw <= 4.0 ? 4.0 : raw <= 5.0 ? 5.0 : 10.0;
    if (raw > 0 && raw <= scale) {
      const normalized = scale === 4.0 ? raw : (raw / scale) * 4.0;
      return Math.round(normalized * 100) / 100;
    }
  }
  return null;
}

function extractDegree(text: string): string | null {
  const patterns: [RegExp, string][] = [
    [/\b(?:ph\.?d|doctorate)\b/i, 'PhD / Doctorate'],
    [/\b(?:m\.?sc|m\.?eng|m\.?a\.?|master|magister|s2)\b/i, 'Master / S2'],
    [/\b(?:b\.?sc|b\.?eng|b\.?a\.?|bachelor|sarjana|s\.kom|s\.t\.?|s\.e\.?|s\.si|s\.pd|s1)\b/i, 'Bachelor / S1']
  ];
  for (const [re, label] of patterns) {
    if (re.test(text)) return label;
  }
  return null;
}

function extractExperienceYears(text: string): number | null {
  const m = text.match(/(\d{1,2})\+?\s*(?:years?|yrs?|tahun)\s*(?:of\s*)?(?:experience|pengalaman|working|kerja)/i);
  if (m) {
    const yrs = parseInt(m[1], 10);
    if (yrs >= 0 && yrs <= 40) return yrs;
  }
  return null;
}

/**
 * Pure synchronous offline CV analyzer — works in browser & Node tests without any API calls.
 */
export function analyzeCvText(rawText: string, fileName = 'CV.txt', pages?: number, parseTimeMs = 1): CvProfile {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const textLower = rawText.toLowerCase();
  const skillsSection = extractSkillsSection(rawText);

  const domainMatches: CvDomainMatch[] = [];
  const keywordScoreMap = new Map<string, number>();

  for (const domain of SKILL_TAXONOMY) {
    let domainScore = 0;
    const hits: string[] = [];

    for (const kw of domain.keywords) {
      const totalHits = countKeywordHits(textLower, kw);
      if (totalHits > 0) {
        const inSkillsBonus = skillsSection && countKeywordHits(skillsSection, kw) > 0 ? 2 : 0;
        const phraseBonus = kw.includes(' ') ? 1.5 : 1;
        const weight = (Math.min(totalHits, 4) + inSkillsBonus) * phraseBonus;
        domainScore += weight;
        hits.push(kw);
        keywordScoreMap.set(kw, (keywordScoreMap.get(kw) || 0) + weight);
      }
    }

    if (domainScore > 0) {
      domainMatches.push({
        skillId: domain.id,
        score: Math.round(domainScore * 10) / 10,
        hits: hits.slice(0, 8)
      });
    }
  }

  domainMatches.sort((a, b) => b.score - a.score);

  const detectedKeywords = Array.from(keywordScoreMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([kw]) => kw);

  const { ieltsScore, toeflScore, estimatedIelts } = extractEnglishScores(rawText);
  const gpaScore = extractGpa(rawText);
  const degreeDetected = extractDegree(rawText);
  const yearsExperience = extractExperienceYears(rawText);

  const analyzeMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;

  return {
    fileName,
    charCount: rawText.length,
    pages,
    parseTimeMs: Math.max(1, Math.round(parseTimeMs + analyzeMs)),
    topDomains: domainMatches.slice(0, 5),
    detectedKeywords,
    ieltsScore,
    toeflScore,
    estimatedIelts,
    gpaScore,
    degreeDetected,
    yearsExperience
  };
}

/**
 * Extracts text from a PDF file 100% locally in the browser using pdfjs-dist.
 */
export async function parseCvFileOffline(file: File): Promise<CvProfile> {
  const t0 = performance.now();
  const ext = file.name.split('.').pop()?.toLowerCase();

  if (ext === 'txt' || ext === 'md') {
    const text = await file.text();
    const elapsed = performance.now() - t0;
    return analyzeCvText(text, file.name, 1, elapsed);
  }

  // Dynamic import so non-browser environments (Node tests) can still import analyzeCvText cleanly
  const pdfjsLib = await import('pdfjs-dist');
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pageTexts.push(strings.join(' '));
  }

  const fullText = pageTexts.join('\n');
  const elapsed = performance.now() - t0;
  return analyzeCvText(fullText, file.name, pdf.numPages, elapsed);
}

export const SAMPLE_CV_TEXT = `ERLANGGA PUTRA — Data & AI Engineer
Jakarta, Indonesia | Bachelor of Computer Science (S.Kom) | GPA / IPK: 3.74 / 4.00
English Proficiency: IELTS Academic 7.0 (TOEFL iBT equivalent 98) | 3 years of experience

SUMMARY
Machine Learning & Backend Engineer experienced in building scalable Python data pipelines, NLP/LLM retrieval systems, and cloud-native APIs.

TECHNICAL SKILLS
- AI & Data: Python, PyTorch, TensorFlow, Scikit-Learn, SQL, Pandas, NLP, Big Data Analytics
- Engineering & Cloud: Docker, Kubernetes, TypeScript, React, PostgreSQL, AWS, Cybersecurity Fundamentals
- Sustainability Interest: Clean Energy Data Optimization & Smart Grid Forecasting

EXPERIENCE
Senior Data Engineer (2023–Present): Built real-time analytics pipelines and predictive machine learning models for energy grid forecasting.`;
