import { completeActivityDetail } from "./onboardingEvidence";
import { recommenderScore } from "./recommendation";
import type { ActivityCard, Letter, Profile, SavedScores } from "@/onboarding/types";

export function gradeName(grade: string | null | undefined): string {
  const value = grade?.trim().toLowerCase() ?? "";
  if (value === "freshman") return "Freshman";
  if (value === "sophomore") return "Sophomore";
  if (value === "junior") return "Junior";
  if (value === "senior") return "Senior";
  if (value === "freshman" || value === "sophomore" || value === "junior" || value === "senior") return value;
  if (["Freshman", "Sophomore", "Junior", "Senior"].includes(grade?.trim() ?? "")) return grade!.trim();
  return "";
}

export function isSenior(grade: string | null | undefined): boolean {
  return gradeName(grade) === "Senior";
}

function rigor(name: string, standing: string): number {
  const text = `${name} ${standing}`.toLowerCase();
  if (/\bap\b|\bib\b|\baice\b|post-ap|multivariable|differential|linear algebra/.test(text)) {
    return /bc|physics c|\bhl\b|multivariable|differential|linear algebra/.test(text) ? 94 : 86;
  }
  if (/honors/.test(text)) return 64;
  if (/remedial|support/.test(text)) return 16;
  if (/foundation|intro|survey|exploratory/.test(text)) return 28;
  if (/algebra 2|algebra ii/.test(text)) return 42;
  if (/algebra 1|algebra i\b/.test(text)) return 30;
  if (/geometry/.test(text)) return 36;
  if (/precalculus|pre-calculus/.test(text)) return 50;
  if (/calculus/.test(text)) return 58;
  if (/biology/.test(text)) return 40;
  if (/chemistry/.test(text)) return 46;
  if (/physics/.test(text)) return 50;
  if (/english/.test(text)) return 38;
  if (/history|government|economics/.test(text)) return 40;
  if (/entrepreneur|business|marketing/.test(text)) return 30;
  return 34;
}

export function classRankPercent(raw: string | null | undefined): number | null {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower.includes("does not rank") || lower.includes("doesn't rank") || lower.includes("not ranked") || lower === "unranked" || lower === "no rank") return null;
  const rankOf = trimmed.match(/^\s*(?:rank(?:ed)?\s*)?#?\s*(\d{1,5})\s*(?:st|nd|rd|th)?\s*(?:\/|of|out\s+of|in)\s*(?:a\s+class\s+of\s+)?(\d{1,6})\s*(?:students)?\s*$/i);
  if (rankOf) {
    const rank = Number(rankOf[1]);
    const size = Number(rankOf[2]);
    if (rank > 0 && size > 1 && rank <= size) return Math.min(100, Math.max(0, (1 - (rank - 1) / (size - 1)) * 100));
    return null;
  }
  const top = trimmed.match(/^\s*top\s*(\d{1,3}(?:\.\d+)?)\s*(?:%|percent)\s*$/i);
  if (top) {
    const percent = Number(top[1]);
    if (percent > 0 && percent <= 100) return Math.min(100, Math.max(0, 100 - percent));
  }
  const percentile = trimmed.match(/^\s*(\d{1,3}(?:\.\d+)?)\s*(?:st|nd|rd|th)?\s*percentile\s*$/i);
  if (percentile) {
    const value = Number(percentile[1]);
    if (value >= 0 && value <= 100) return value;
  }
  return null;
}

function partialCourseRigor(profile: Profile): number | null {
  const counts = [profile.apCourseCount, profile.honorsCourseCount, profile.ibCourseCount, profile.dualCourseCount, profile.standardCourseCount];
  if (counts.some((count) => !Number.isFinite(count) || count < 0)) return null;
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total <= 0) return null;
  const weighted = profile.apCourseCount * 86 + profile.ibCourseCount * 86 + profile.dualCourseCount * 72 + profile.honorsCourseCount * 64 + profile.standardCourseCount * 34;
  const breadth = Math.min(1, total / 6);
  return Math.min(100, Math.max(0, (weighted / total) * (0.22 + 0.78 * breadth)));
}

/** Missing evidence earns no points; never redistribute its allocated weight. */
export function boundedScore(value: number | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}

function gpaPercent(raw: string, scale: number): number | null {
  if (!raw?.trim() || !Number.isFinite(scale) || scale <= 0) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 && value <= scale ? value / scale * 100 : null;
}

export function courseRigorScore(profile: Profile): number | null {
  const classes = profile.classes.filter((item) => item.name.trim());
  if (!classes.length) return partialCourseRigor(profile);
  const values = classes.map((item) => typeof item.rigorRating === "number" && Number.isFinite(item.rigorRating) && item.rigorRating >= 0 && item.rigorRating <= 10
    ? item.rigorRating * 10 : rigor(item.name, item.standing));
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function academicsScore(profile: Profile): number | null {
  const parts = [gpaPercent(profile.gpaUnweighted, profile.gpaUnweightedScale ?? 4),
    gpaPercent(profile.gpaWeighted, profile.gpaWeightedScale ?? 5), courseRigorScore(profile), classRankPercent(profile.classRank)];
  return parts.every((value) => value == null) ? null : parts.reduce<number>((sum, value) => sum + boundedScore(value) * 0.25, 0);
}

function examAverage(profile: Profile): number | null {
  const valid = (raw: string, max: number) => raw.trim() && Number.isInteger(Number(raw)) && Number(raw) >= 1 && Number(raw) <= max;
  const values = [
    ...profile.apTests.filter((exam) => (!exam.status || exam.status === "completed") && valid(exam.score, 5)).map((exam) => Number(exam.score) / 5 * 100),
    ...profile.ibTests.filter((exam) => valid(exam.score, 7)).map((exam) => Number(exam.score) / 7 * 100),
  ];
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

const ACT_TO_SAT: Record<number, number> = {
  36: 1590, 35: 1540, 34: 1500, 33: 1460, 32: 1430, 31: 1400, 30: 1370, 29: 1340, 28: 1310,
  27: 1280, 26: 1240, 25: 1210, 24: 1180, 23: 1140, 22: 1110, 21: 1080, 20: 1040, 19: 1010,
  18: 970, 17: 930, 16: 890, 15: 850, 14: 800, 13: 760, 12: 710, 11: 670, 10: 630, 9: 590,
};

export function actToSat(composite: number): number {
  if (!Number.isFinite(composite)) return 400;
  const clamped = Math.min(36, Math.max(1, composite));
  const lower = Math.floor(clamped);
  const upper = Math.min(36, lower + 1);
  const fraction = clamped - lower;
  const point = (act: number) => ACT_TO_SAT[act] ?? 400 + ((act - 1) / 8) * 190;
  return Math.round(point(lower) + (point(upper) - point(lower)) * fraction);
}

function satPercent(score: number): number | null {
  if (!Number.isInteger(score) || score < 400 || score > 1600) return null;
  return ((score - 400) / 1200) * 100;
}

function testingScore(profile: Profile): number | null {
  const sat = Number(profile.sat);
  const act = Number(profile.act);
  const satPercentValue = satPercent(sat);
  const actPercent = Number.isInteger(act) && act >= 1 && act <= 36 ? testingPercentFor("ACT", act) : null;
  const standardized = satPercentValue != null && actPercent != null ? Math.max(satPercentValue, actPercent) : (satPercentValue ?? actPercent);
  const exams = examAverage(profile);
  if (standardized == null && exams == null) return null;
  return boundedScore(standardized) * 0.85 + boundedScore(exams) * 0.15;
}

function activityScore(card: ActivityCard): number {
  const amount = Number(card.duration);
  const months = card.unit === "years" ? (Number.isFinite(amount) ? amount * 12 : 0) : Number.isFinite(amount) ? amount : 0;
  const years = months / 12;
  const impact = card.impact.toLowerCase();
  const role = card.role.toLowerCase();
  const dollars = impactDollars(impact);
  const percent = Number(impact.match(/(\d+(\.\d+)?)\s*%/)?.[1] ?? 0);
  let score = 0;
  let impactLocked = false;
  if (/isef|usamo|international/.test(impact)) score = 9;
  else if (/national|icdc/.test(impact)) score = 8;
  else if (/\bstate\b/.test(impact)) score = 7;
  else if (/regional|district|sectional/.test(impact)) score = 6;
  else if (/taught/.test(impact) && (percent >= 100 || dollars >= 100_000)) {
    score = 10;
    impactLocked = true;
  } else if (dollars >= 1_000_000) {
    score = 9;
    impactLocked = true;
  } else if (dollars >= 250_000) {
    score = 8;
    impactLocked = true;
  } else if (dollars >= 50_000) {
    score = 7;
    impactLocked = true;
  } else if (dollars >= 10_000) {
    score = 6;
    impactLocked = true;
  } else if (dollars >= 1_000) {
    score = 5;
    impactLocked = true;
  } else if (percent >= 200) {
    score = 9;
    impactLocked = true;
  } else if (percent >= 100) {
    score = 8;
    impactLocked = true;
  } else if (percent >= 40) {
    score = 6;
    impactLocked = true;
  } else if (percent >= 20) {
    score = 5;
    impactLocked = true;
  } else if (/built|users|solved/.test(impact)) {
    score = 5;
    impactLocked = true;
  } else if (months < 3) score = 0;
  else if (years < 3) score = 1;
  else score = 2;

  if (!impactLocked && score > 0 && score < 10) {
    if (/president|founder|captain|officer|chair|vice president|director|editor|lead/.test(role)) score += 0.5;
    if (years >= 2) score += 0.5;
    if (months > 0 && months < 3) score -= 0.5;
    if (score > 9 && years < 2) score = 9;
  }
  return Math.min(10, Math.max(0, score));
}

export function activityCardsFor(profile: Profile): ActivityCard[] {
  const explicit = profile.activityCards.filter((card) => card.name.trim());
  if (explicit.length) return explicit;
  return Object.entries(profile.activities).filter(([category]) => profile.categories.includes(category)).flatMap(([category, names]) => names.flatMap((name, index) => {
    const detail = profile.details[`${category}#${index}`];
    return name.trim() && completeActivityDetail(detail) ? [{ name, role: detail.role ?? "", impact: detail.impact, duration: String(detail.duration), unit: detail.unit }] : [];
  }));
}

export function lettersFor(profile: Profile): Letter[] {
  const explicit = profile.letters.filter((letter) => letter.name.trim());
  if (explicit.length) return explicit;
  return profile.recs.filter((rec) => rec.trim()).map((rec) => {
    const [name, relationship = "", did = ""] = rec.split(" — ");
    return { name, how: did, impact: relationship, score: recommenderScore(did, relationship) };
  });
}

export function activityScores(profile: Profile): { name: string; score: number }[] {
  return activityCardsFor(profile)
    .filter((card) => card.name.trim())
    .map((card) => ({ name: card.name.trim(), score: Math.round(activityScore(card) * 10) / 10 }));
}

function activitiesPillar(profile: Profile): number | null {
  const ranked = activityScores(profile).map((item) => item.score).sort((left, right) => right - left);
  if (!ranked.length) return null;
  const best = ranked[0];
  const second = ranked[1] ?? best;
  const rest = ranked.length > 2 ? ranked.slice(2).reduce((sum, value) => sum + value, 0) / (ranked.length - 2) : second;
  return (0.5 * best + 0.3 * second + 0.2 * rest) * 10;
}

function essayScore(profile: Profile): number | null {
  const ratings = profile.essayRatings;
  if (!ratings || ratings.length < 6 || ratings.some((value) => !Number.isFinite(value) || value < 0 || value > 5) || ratings.every((value) => value === 0)) return null;
  const weights = [2, 2, 1.5, 1.5, 1.5, 1.5];
  const scale = Math.max(...ratings) > 1 ? 5 : 1;
  const total = ratings.slice(0, 6).reduce((sum, value, index) => sum + (value / scale) * weights[index], 0);
  return Math.min(100, (total / 10) * 100);
}

function recommendationScore(profile: Profile): number | null {
  const scores = lettersFor(profile)
    .filter((letter) => letter.name.trim())
    .map((letter) => boundedScore(letter.score) * 0.8 + boundedScore(letter.sourceScore) * 0.2)
    .filter((value) => Number.isFinite(value))
    .sort((left, right) => right - left)
    .slice(0, 3);
  if (!scores.length) return null;
  return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}

function academicImprovement(values: number[]): number | null {
  const series = values.filter((value) => Number.isFinite(value) && value >= 0 && value <= 100);
  if (series.length < 2) return null;
  if (series.some((value) => value <= 5) && series.some((value) => value > 10)) return null;
  const first = series[0];
  const last = series[series.length - 1];
  const delta = last - first;
  if (delta < 0) return Math.min(100, Math.max(0, 50 + 50 * Math.max(-1, delta / 8)));
  const headroom = Math.max(1, 100 - first);
  const rawGain = Math.min(1, delta / 8);
  const headroomGain = Math.min(1, delta / headroom);
  const steps = series.slice(1).map((value, index) => (value >= series[index] ? 1 : 0));
  const consistency = steps.length ? steps.reduce((sum: number, value) => sum + value, 0) / steps.length : 1;
  const gain = (0.5 * rawGain + 0.5 * headroomGain) * (0.5 + 0.5 * consistency);
  return Math.min(100, Math.max(0, 50 + 50 * gain));
}

function improvementScore(profile: Profile): number | null {
  // Use evidence history, never the derived OVR/academics chart (which feeds back into itself).
  const evidence = profile.improvementEvidence;
  const currentGpa = gpaPercent(profile.gpaUnweighted, profile.gpaUnweightedScale ?? 4);
  const priorGpa = gpaPercent(profile.gpaPrevious, profile.gpaUnweightedScale ?? 4);
  const gpa = evidence?.gpa?.length ? academicImprovement(evidence.gpa)
    : priorGpa != null && currentGpa != null ? academicImprovement([priorGpa, currentGpa]) : null;
  const parts = [
    { value: gpa, weight: 0.35 },
    { value: academicImprovement(evidence?.activities ?? []), weight: 0.25 },
    { value: academicImprovement(evidence?.rigor ?? []), weight: 0.30 },
    { value: academicImprovement(evidence?.classRank ?? []), weight: 0.10 },
  ];
  if (parts.every((part) => part.value == null)) return null;
  return parts.reduce((sum, part) => sum + boundedScore(part.value) * part.weight, 0);
}

export const SCORE_VERSION = 2;
export const OVR_WEIGHTS = { academics: 0.42, activities: 0.25, testing: 0.12, essay: 0.08, recommendations: 0.03, improvement: 0.10 } as const;
export const NO_TEST_OVR_WEIGHTS = { academics: 0.45, activities: 0.30, testing: 0, essay: 0.10, recommendations: 0.05, improvement: 0.10 } as const;
type Pillars = Omit<SavedScores, "overall">;

export function overallFromPillars(pillars: Pillars, testOptional = false): number {
  const weights = testOptional ? NO_TEST_OVR_WEIGHTS : OVR_WEIGHTS;
  const value = (Object.keys(weights) as (keyof Pillars)[]).reduce((sum, key) => sum + boundedScore(pillars[key]) * weights[key], 0);
  return Math.floor(boundedScore(value) + 1e-9);
}

function rawPillars(profile: Profile): Pillars {
  return {
    academics: boundedScore(academicsScore(profile)),
    testing: profile.testOptional ? 0 : boundedScore(testingScore(profile)),
    activities: boundedScore(activitiesPillar(profile)),
    essay: isSenior(profile.grade) ? boundedScore(essayScore(profile)) : 0,
    recommendations: boundedScore(recommendationScore(profile)),
    improvement: boundedScore(improvementScore(profile)),
  };
}

export function recomputeScores(profile: Profile): SavedScores {
  const raw = rawPillars(profile);
  return {
    overall: overallFromPillars(raw, profile.testOptional),
    academics: Math.round(raw.academics), testing: Math.round(raw.testing), activities: Math.round(raw.activities),
    essay: Math.round(raw.essay), recommendations: Math.round(raw.recommendations), improvement: Math.round(raw.improvement),
  };
}

export function testingPercentFor(test: "SAT" | "ACT", score: number): number {
  if (test === "SAT") return satPercent(score) ?? 0;
  if (!Number.isInteger(score) || score < 1 || score > 36) return 0;
  return score === 36 ? 100 : satPercent(actToSat(score)) ?? 0;
}

const SPELLED: Record<string, number> = {
  a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};

function spelledDollarAmount(text: string): number {
  const match = text.toLowerCase().match(/((?:[a-z]+[\s-]){1,6})(thousand|million|billion)\s+dollars/);
  if (!match) return 0;
  const words = match[1].trim().split(/[\s-]+/).filter(Boolean);
  const numberWords: string[] = [];
  for (let index = words.length - 1; index >= 0 && numberWords.length < 4; index -= 1) {
    if (SPELLED[words[index]] == null) break;
    numberWords.unshift(words[index]);
  }
  if (!numberWords.length) return 0;
  const value = numberWords.reduce((sum, word) => sum + SPELLED[word], 0);
  const scale = match[2] === "billion" ? 1_000_000_000 : match[2] === "million" ? 1_000_000 : 1_000;
  return value * scale;
}

function impactDollars(impact: string): number {
  if (/\brevenue\b/i.test(impact) && !/\bprofit\b/i.test(impact)) return 0;
  const spelled = spelledDollarAmount(impact);
  if (spelled > 0) return spelled;
  const moneyText = impact.replace(/\d+(\.\d+)?\s*%/g, " ").replace(/\d+(\.\d+)?\s*years?/g, " ");
  return Number(moneyText.replace(/[^0-9.]/g, "")) || 0;
}

/** The argument is the SAT/ACT subscore, not the entire Testing pillar. */
export function overallReplacingTesting(profile: Profile, standardized: number): number {
  if (profile.testOptional) return recomputeScores(profile).overall;
  const base = rawPillars(profile);
  const testing = boundedScore(standardized) * 0.85 + boundedScore(examAverage(profile)) * 0.15;
  return overallFromPillars({ ...base, testing }, false);
}

export function displayedScores(profile: Profile): SavedScores {
  // Cached snapshots are never authoritative: old totals included missing-section inflation.
  return recomputeScores(profile);
}

/** Track changes in underlying evidence; unrelated saves must not create improvement. */
export function withScoringEvidence(current: Profile, patch: Partial<Profile>): Profile {
  const next = { ...current, ...patch };
  // Onboarding edits must replace their canonical counterparts, including removals.
  if ((patch.activities || patch.details || patch.categories) && !patch.activityCards) {
    const managedNames = new Set(Object.values(current.activities).flat().concat(Object.values(next.activities).flat()));
    const otherCards = current.activityCards.filter(card => card.name.trim() && !managedNames.has(card.name));
    const selected = new Set(next.categories);
    const onboardingCards = Object.entries(next.activities).filter(([category]) => selected.has(category)).flatMap(([category,names]) => names.flatMap((name,index) => {
      const d = next.details[`${category}#${index}`];
      return name.trim() && completeActivityDetail(d) ? [{name, role:d.role ?? "", impact:d.impact, duration:String(d.duration), unit:d.unit}] : [];
    }));
    next.activityCards = [...otherCards, ...onboardingCards];
  }
  if (patch.recs && !patch.letters) next.letters = lettersFor({...next, letters:[]});
  const history = { gpa: [], activities: [], rigor: [], classRank: [], ...current.improvementEvidence };
  const samples = (p: Profile) => ({ gpa: gpaPercent(p.gpaUnweighted, p.gpaUnweightedScale ?? 4),
    activities: activitiesPillar(p), rigor: courseRigorScore(p), classRank: classRankPercent(p.classRank) });
  const before = samples(current), after = samples(next);
  for (const key of Object.keys(history) as (keyof typeof history)[]) {
    if (before[key] == null || after[key] == null || before[key] === after[key]) continue;
    const values = history[key].length ? history[key] : [before[key]!];
    history[key] = [...values, after[key]!].slice(-32);
  }
  return { ...next, improvementEvidence: patch.improvementEvidence ?? history };
}

/** Whitelist only algorithm inputs; never persist passwords or arbitrary profile fields here. */
export function scoringInputs(profile: Profile) {
  return {
    grade: profile.grade, testOptional: profile.testOptional ?? false,
    gpaUnweighted: profile.gpaUnweighted, gpaWeighted: profile.gpaWeighted,
    gpaUnweightedScale: profile.gpaUnweightedScale ?? 4, gpaWeightedScale: profile.gpaWeightedScale ?? 5,
    gpaPrevious: profile.gpaPrevious, classRank: profile.classRank,
    classes: profile.classes, apCourseCount: profile.apCourseCount, honorsCourseCount: profile.honorsCourseCount,
    ibCourseCount: profile.ibCourseCount, dualCourseCount: profile.dualCourseCount, standardCourseCount: profile.standardCourseCount,
    sat: profile.sat, act: profile.act, apTests: profile.apTests, ibTests: profile.ibTests,
    activityCards: activityCardsFor(profile), essayRatings: profile.essayRatings, letters: lettersFor(profile),
    improvementEvidence: profile.improvementEvidence,
  };
}
