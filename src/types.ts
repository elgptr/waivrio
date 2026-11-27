export type FundingType = 'free_tuition' | 'full_waiver' | 'partial_waiver' | 'paid';

export type ApplicationFeeType = 'free' | 'waivable' | 'paid' | 'varies';

export type MatchOrientation = 'balanced' | 'cv_first' | 'pivot';

export interface InterestProfile {
  domains: string[];
  keywords: string[];
  orientation: MatchOrientation;
}

export interface MatchBreakdown {
  abilityScore: number | null;
  interestScore: number | null;
  eligibilityScore: number | null;
  weights: {
    ability: number;
    interest: number;
    eligibility: number;
  };
}

export type Lang = 'id' | 'en';

export type SortKey = 'recommended' | 'country' | 'course' | 'university' | 'cost' | 'duration';

export type SortDir = 'asc' | 'desc';

export interface ProgramItem {
  id: string;
  country: string;
  countryEn: string;
  city: string;
  region: string;
  university: string;
  qsRank: number | null;
  course: string;
  degree: string;
  skills: string[];
  durationMonths: number;
  durationLabel: string;
  fundingType: FundingType;
  isFreeWaiver: boolean;
  effectiveCostUsd: number;
  costDisplay: string;
  waiverNote: string;
  waiverNoteEn: string;
  normalTuition: string;
  applicationFeeType: ApplicationFeeType;
  applicationFeeDisplay: string;
  applicationFeeNote: string;
  applicationFeeNoteEn: string;
  ieltsMin: number;
  toeflMin: number;
  englishNote: string;
  englishNoteEn: string;
  gpaMin: number;
  academicReq: string;
  academicReqEn: string;
  intake: string;
  url: string;
  source: string;
}

export interface ProgramsPayload {
  updatedAt: string;
  totalCount: number;
  freeWaiverCount: number;
  countriesCount: number;
  sources: Record<string, number>;
  programs: ProgramItem[];
}

// Compact tuple: [name, country, alpha2, domain, webPage]
export type UniversityTuple = [string, string, string, string, string];

export interface UniversitiesPayload {
  updatedAt: string;
  count: number;
  items: UniversityTuple[];
}

export interface CvDomainMatch {
  skillId: string;
  score: number;
  hits: string[];
}

export interface CvProfile {
  fileName: string;
  charCount: number;
  pages?: number;
  parseTimeMs: number;
  topDomains: CvDomainMatch[];
  detectedKeywords: string[];
  ieltsScore: number | null;
  toeflScore: number | null;
  estimatedIelts: number | null;
  gpaScore: number | null;
  degreeDetected: string | null;
  yearsExperience: number | null;
}

export interface ProgramMatchResult {
  score: number;
  isPersonalized: boolean;
  matchedSkills: string[];
  matchedCvKeywords: string[];
  matchedInterestDomains: string[];
  matchedInterestKeywords: string[];
  englishEligible: boolean | null;
  gpaEligible: boolean | null;
  breakdown: MatchBreakdown;
}
