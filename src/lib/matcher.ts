import type {
  CvProfile,
  InterestProfile,
  MatchOrientation,
  ProgramItem,
  ProgramMatchResult
} from '../types';
import { SKILL_TAXONOMY } from './taxonomy';

const ORIENTATION_WEIGHTS: Record<
  MatchOrientation,
  { ability: number; interest: number; eligibility: number }
> = {
  balanced: { ability: 45, interest: 35, eligibility: 20 },
  cv_first: { ability: 65, interest: 15, eligibility: 20 },
  pivot: { ability: 20, interest: 60, eligibility: 20 }
};

function cosineSimilarity(vecA: Map<string, number>, vecB: Map<string, number>): number {
  if (vecA.size === 0 || vecB.size === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [k, a] of vecA.entries()) {
    normA += a * a;
    const b = vecB.get(k);
    if (b) dot += a * b;
  }
  for (const b of vecB.values()) {
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function normalizeActiveWeights(
  base: { ability: number; interest: number; eligibility: number },
  active: { ability: boolean; interest: boolean; eligibility: boolean }
): { ability: number; interest: number; eligibility: number } {
  const raw = {
    ability: active.ability ? base.ability : 0,
    interest: active.interest ? base.interest : 0,
    eligibility: active.eligibility ? base.eligibility : 0
  };
  const sum = raw.ability + raw.interest + raw.eligibility;
  if (sum === 0) return { ability: 0, interest: 0, eligibility: 0 };

  const scaled = {
    ability: Math.round((raw.ability / sum) * 100),
    interest: Math.round((raw.interest / sum) * 100),
    eligibility: Math.round((raw.eligibility / sum) * 100)
  };
  const diff = 100 - (scaled.ability + scaled.interest + scaled.eligibility);
  if (diff !== 0) {
    if (scaled.ability >= scaled.interest && scaled.ability >= scaled.eligibility && active.ability) {
      scaled.ability += diff;
    } else if (scaled.interest >= scaled.eligibility && active.interest) {
      scaled.interest += diff;
    } else if (active.eligibility) {
      scaled.eligibility += diff;
    }
  }
  return scaled;
}

/**
 * Scientific Person-Environment Fit (P-E Fit) + Vector Cosine Similarity + MCDA matcher.
 * Separates Demands-Abilities (CV/Skills), Needs-Supplies (Study Interests), and Eligibility (IELTS/GPA),
 * keeping tuition/application fees decoupled from academic match percentage.
 */
export function computeProgramMatch(
  program: ProgramItem,
  selectedSkills: Set<string>,
  cvProfile: CvProfile | null,
  interest?: InterestProfile | null
): ProgramMatchResult {
  let englishEligible: boolean | null = null;
  let gpaEligible: boolean | null = null;
  const eligibilityParts: number[] = [];

  if (cvProfile?.estimatedIelts !== null && cvProfile?.estimatedIelts !== undefined) {
    englishEligible = cvProfile.estimatedIelts >= program.ieltsMin;
    const ieltsScore = englishEligible
      ? 100
      : Math.max(20, Math.round(100 - (program.ieltsMin - cvProfile.estimatedIelts) * 45));
    eligibilityParts.push(ieltsScore);
  }

  if (cvProfile?.gpaScore !== null && cvProfile?.gpaScore !== undefined) {
    gpaEligible = cvProfile.gpaScore >= program.gpaMin;
    const gpaFit = gpaEligible
      ? 100
      : Math.max(25, Math.round(100 - (program.gpaMin - cvProfile.gpaScore) * 60));
    eligibilityParts.push(gpaFit);
  }

  const programVec = new Map<string, number>();
  for (const s of program.skills) programVec.set(s, 1);

  const programHaystack =
    `${program.course} ${program.academicReqEn} ${program.waiverNoteEn} ${program.skills.join(' ')}`.toLowerCase();

  // 1. Demands-Abilities Fit (CV Profile or manual selected skill chips)
  let abilityScore: number | null = null;
  let matchedSkills: string[] = [];
  let matchedCvKeywords: string[] = [];

  if (cvProfile && cvProfile.topDomains.length > 0) {
    const cvVec = new Map<string, number>();
    const maxWeight = Math.max(...cvProfile.topDomains.map((d) => d.score), 1);
    for (const d of cvProfile.topDomains) {
      cvVec.set(d.skillId, d.score / maxWeight);
    }

    matchedSkills = program.skills.filter((s) => cvVec.has(s));
    matchedCvKeywords = cvProfile.detectedKeywords.filter((kw) =>
      programHaystack.includes(kw.toLowerCase())
    );

    const cos = cosineSimilarity(cvVec, programVec);
    const cov = matchedSkills.length / Math.max(1, program.skills.length);
    const baseAbility = (0.65 * cos + 0.35 * cov) * 85;
    const kwBonus = Math.min(20, matchedCvKeywords.length * 7);
    abilityScore = Math.max(0, Math.min(100, Math.round(baseAbility + kwBonus)));
  } else if (selectedSkills.size > 0) {
    const skillVec = new Map<string, number>();
    for (const s of selectedSkills) skillVec.set(s, 1);
    matchedSkills = program.skills.filter((s) => skillVec.has(s));

    if (matchedSkills.length === 0) {
      abilityScore = 0;
    } else {
      const cos = cosineSimilarity(skillVec, programVec);
      const cov = matchedSkills.length / Math.max(1, program.skills.length);
      abilityScore = Math.min(100, Math.round((0.65 * cos + 0.35 * cov) * 100));
    }
  }

  // 2. Needs-Supplies Fit (Explicit Study Interest Domains + Free-text Interest Keywords)
  let interestScore: number | null = null;
  let matchedInterestDomains: string[] = [];
  let matchedInterestKeywords: string[] = [];

  const interestDomains = interest?.domains || [];
  const interestKeywords = (interest?.keywords || []).map((k) => k.trim()).filter(Boolean);

  if (interestDomains.length > 0 || interestKeywords.length > 0) {
    const interestVec = new Map<string, number>();
    for (const d of interestDomains) {
      interestVec.set(d, 1);
    }

    // Infer soft domain affinity from free-text interest keywords using taxonomy
    for (const kw of interestKeywords) {
      const kwLower = kw.toLowerCase();
      for (const tax of SKILL_TAXONOMY) {
        if (
          tax.id.toLowerCase().includes(kwLower) ||
          tax.labelEn.toLowerCase().includes(kwLower) ||
          tax.labelId.toLowerCase().includes(kwLower) ||
          tax.keywords.some((tk) => tk.includes(kwLower) || kwLower.includes(tk))
        ) {
          if (!interestVec.has(tax.id)) {
            interestVec.set(tax.id, 0.7);
          }
        }
      }
    }

    matchedInterestDomains = program.skills.filter((s) => interestVec.has(s));
    matchedInterestKeywords = interestKeywords.filter((kw) =>
      programHaystack.includes(kw.toLowerCase())
    );

    if (interestVec.size > 0) {
      const cosInt = cosineSimilarity(interestVec, programVec);
      const covInt = matchedInterestDomains.length / Math.max(1, program.skills.length);
      const hasKw = interestKeywords.length > 0;
      const domainPart = (0.65 * cosInt + 0.35 * covInt) * (hasKw ? 82 : 100);
      const kwPart = Math.min(25, matchedInterestKeywords.length * 13);
      interestScore = Math.max(0, Math.min(100, Math.round(domainPart + kwPart)));
    } else {
      const ratio = matchedInterestKeywords.length / Math.max(1, interestKeywords.length);
      interestScore =
        matchedInterestKeywords.length > 0
          ? Math.min(100, Math.round(55 + ratio * 45))
          : 0;
    }
  }

  // 3. Eligibility Fit (only weighted into personalized match when Ability or Interest is active)
  const isPersonalized = abilityScore !== null || interestScore !== null;
  const eligibilityScore =
    eligibilityParts.length > 0
      ? Math.round(eligibilityParts.reduce((a, b) => a + b, 0) / eligibilityParts.length)
      : null;

  if (!isPersonalized) {
    return {
      score: 0,
      isPersonalized: false,
      matchedSkills: [],
      matchedCvKeywords: [],
      matchedInterestDomains: [],
      matchedInterestKeywords: [],
      englishEligible,
      gpaEligible,
      breakdown: {
        abilityScore: null,
        interestScore: null,
        eligibilityScore,
        weights: { ability: 0, interest: 0, eligibility: 0 }
      }
    };
  }

  const orientation: MatchOrientation = interest?.orientation || 'balanced';
  const weights = normalizeActiveWeights(ORIENTATION_WEIGHTS[orientation], {
    ability: abilityScore !== null,
    interest: interestScore !== null,
    eligibility: eligibilityScore !== null
  });

  const weightedTotal =
    ((abilityScore ?? 0) * weights.ability +
      (interestScore ?? 0) * weights.interest +
      (eligibilityScore ?? 0) * weights.eligibility) /
    100;

  return {
    score: Math.max(0, Math.min(100, Math.round(weightedTotal))),
    isPersonalized: true,
    matchedSkills,
    matchedCvKeywords: matchedCvKeywords.slice(0, 6),
    matchedInterestDomains,
    matchedInterestKeywords: matchedInterestKeywords.slice(0, 6),
    englishEligible,
    gpaEligible,
    breakdown: {
      abilityScore,
      interestScore,
      eligibilityScore,
      weights
    }
  };
}
