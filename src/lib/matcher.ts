import type { CvProfile, ProgramItem, ProgramMatchResult } from '../types';

/**
 * Computes how well a Master's program matches either the uploaded CV profile
 * or manually selected skill chips.
 */
export function computeProgramMatch(
  program: ProgramItem,
  selectedSkills: Set<string>,
  cvProfile: CvProfile | null
): ProgramMatchResult {
  let englishEligible: boolean | null = null;
  let gpaEligible: boolean | null = null;

  if (cvProfile?.estimatedIelts !== null && cvProfile?.estimatedIelts !== undefined) {
    englishEligible = cvProfile.estimatedIelts >= program.ieltsMin;
  }
  if (cvProfile?.gpaScore !== null && cvProfile?.gpaScore !== undefined) {
    gpaEligible = cvProfile.gpaScore >= program.gpaMin;
  }

  // Case 1: Active CV Profile drives matching (plus any extra manual chip clicks)
  if (cvProfile && cvProfile.topDomains.length > 0) {
    const cvSkillSet = new Set(
      selectedSkills.size > 0
        ? Array.from(selectedSkills)
        : cvProfile.topDomains.slice(0, 3).map((d) => d.skillId)
    );

    const matchedSkills = program.skills.filter((s) => cvSkillSet.has(s));

    // Weighted domain alignment (up to 58 points)
    let domainScore = 0;
    const maxDomainWeight = Math.max(...cvProfile.topDomains.map((d) => d.score), 1);
    for (const d of cvProfile.topDomains) {
      if (program.skills.includes(d.skillId)) {
        const rankWeight = d.score / maxDomainWeight;
        domainScore = Math.max(domainScore, 36 + rankWeight * 22);
      }
    }
    if (matchedSkills.length >= 2) domainScore += 6;

    // Direct CV keyword hit inside course name or academic requirements (up to 24 points)
    const programHaystack = `${program.course} ${program.academicReqEn}`.toLowerCase();
    const matchedCvKeywords = cvProfile.detectedKeywords.filter((kw) =>
      programHaystack.includes(kw.toLowerCase())
    );
    const keywordScore = Math.min(24, matchedCvKeywords.length * 8);

    // Eligibility + Free Waiver bonuses
    const engScore = englishEligible === true ? 8 : englishEligible === false ? -10 : 4;
    const gpaScoreBonus = gpaEligible === true ? 4 : gpaEligible === false ? -6 : 2;
    const waiverBonus = program.isFreeWaiver ? 8 : 0;

    const rawTotal = Math.round(domainScore + keywordScore + engScore + gpaScoreBonus + waiverBonus);
    const clamped = Math.max(15, Math.min(100, rawTotal));

    return {
      score: clamped,
      matchedSkills,
      matchedCvKeywords: matchedCvKeywords.slice(0, 5),
      englishEligible,
      gpaEligible
    };
  }

  // Case 2: Manual skill chips selected
  if (selectedSkills.size > 0) {
    const matchedSkills = program.skills.filter((s) => selectedSkills.has(s));
    if (matchedSkills.length === 0) {
      return {
        score: 0,
        matchedSkills: [],
        matchedCvKeywords: [],
        englishEligible,
        gpaEligible
      };
    }
    const ratio = matchedSkills.length / selectedSkills.size;
    const base = Math.round(62 + ratio * 30);
    const waiverBoost = program.isFreeWaiver ? 8 : 0;
    return {
      score: Math.min(100, base + waiverBoost),
      matchedSkills,
      matchedCvKeywords: [],
      englishEligible,
      gpaEligible
    };
  }

  // Case 3: Default browsing mode (no skills or CV active)
  const waiverBase = program.isFreeWaiver ? 95 : 80;
  const rankBonus = program.qsRank && program.qsRank <= 30 ? 5 : program.qsRank && program.qsRank <= 100 ? 3 : 0;
  return {
    score: Math.min(100, waiverBase + rankBonus),
    matchedSkills: [],
    matchedCvKeywords: [],
    englishEligible,
    gpaEligible
  };
}
