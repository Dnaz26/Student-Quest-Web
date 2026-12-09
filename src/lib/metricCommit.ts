import { saveHomeProfile } from "@/lib/account";
import { tierFor } from "@/lib/rank";
import { recomputeScores, withScoringEvidence } from "@/lib/scoring";
import { saveMetrics } from "@/lib/update";
import type { Profile } from "@/onboarding/types";

const LABEL: Record<string, string> = { sat: "SAT", act: "ACT", gpaUnweighted: "unweighted GPA", gpaWeighted: "weighted GPA", classRank: "class rank" };

/** Writes metric changes, recomputes OVR and pillars, and saves. Returns the full patch to apply. */
export function commitMetrics(current: Profile, patch: Partial<Profile>): Partial<Profile> {
  const next = withScoringEvidence(current, patch);
  const savedScores = recomputeScores(next);
  const rankTier = tierFor(savedScores.overall).name;
  const add = (values: number[], value: number) => [...values, value].slice(-8);
  const series = next.improvementSeries;
  const improvementSeries = {
    ovr: add(series.ovr, savedScores.overall),
    academics: add(series.academics, savedScores.academics),
    extracurriculars: add(series.extracurriculars, savedScores.activities),
    essay: add(series.essay, savedScores.essay),
    testing: add(series.testing, savedScores.testing),
    recommendations: add(series.recommendations, savedScores.recommendations),
  };
  const full = { ...patch, improvementEvidence: next.improvementEvidence, savedScores, rankTier, improvementSeries };
  const stored = { ...next, ...full };
  void saveHomeProfile(stored).catch(() => undefined);
  void saveMetrics(stored).catch(() => undefined);
  return full;
}

export function describeMetrics(patch: Record<string, string>): string {
  return Object.entries(patch)
    .map(([key, value]) => `${LABEL[key] ?? key} ${value}`)
    .join(", ");
}
