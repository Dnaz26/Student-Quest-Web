/** Numbers Questy can write to the student's file from chat. */
export type MetricUpdate = Partial<Record<"sat" | "act" | "gpaUnweighted" | "gpaWeighted" | "classRank", string>>;

import type { ChatPrompt } from "@/lib/counseling";
import { specificPrompt, type QuestyTurn } from "@/lib/questyChat";
import type { FeatureRun } from "@/lib/questyTools";
import { visibleActivities, visibleClasses } from "@/lib/update";
import type { Profile } from "@/onboarding/types";
import { admissionChance } from "@/lib/admission";
import { displayedScores } from "@/lib/scoring";

export function questyContext(profile: Profile) {
  const scores = displayedScores(profile);
  return {
    name: profile.firstName || profile.name,
    grade: profile.grade,
    state: profile.state,
    school: profile.school,
    major: profile.major,
    firstGen: profile.firstGen,
    testChoice: profile.testChoice,
    testOptional: profile.testOptional ?? false,
    scores: {
      overall: scores.overall,
      academics: scores.academics,
      testing: scores.testing,
      activities: scores.activities,
      essay: scores.essay,
      recommendations: scores.recommendations,
      improvement: scores.improvement,
    },
    recommenders: profile.recs.filter((rec) => rec.trim()),
    earlyDecision: profile.applyingEarlyDecision ? profile.dreamSchoolRecords.find((school) => school.id === profile.earlyDecisionSchoolId)?.name ?? null : null,
    sat: profile.sat,
    act: profile.act,
    gpaUnweighted: profile.gpaUnweighted,
    gpaWeighted: profile.gpaWeighted,
    classRank: profile.classRank,
    apCourseCount: profile.apCourseCount,
    honorsCourseCount: profile.honorsCourseCount,
    classes: visibleClasses(profile)
      .filter((item) => item.name.trim())
      .map((item) => ({ name: item.name, grade: item.grade || item.entries[0]?.score || "", rigor: item.rigor })),
    activities: visibleActivities(profile)
      .filter((item) => item.title.trim())
      .map((item) => ({ title: item.title, role: item.role, impact: item.impact })),
    dreamSchools: profile.dreamSchoolRecords.map((school) => ({
      name: school.name,
      acceptancePercent: school.acceptancePercent,
      averageSat: school.averageSat,
      // Same engine the app shows; Questy cites this number, never its own.
      chance: admissionChance(school.acceptancePercent, scores.overall),
    })),
    essayTopic: profile.metrics?.essayTopic ?? "",
    income: profile.income,
  };
}

export async function askQuesty(
  profile: Profile,
  text: string,
  history: { role: "user" | "questy"; text: string; prompt?: ChatPrompt }[],
): Promise<(QuestyTurn & { tool?: FeatureRun; metrics?: MetricUpdate }) | null> {
  try {
    const response = await fetch("/api/questy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        history: history.slice(-16).map((message) => ({ role: message.role, text: message.text })),
        profile: questyContext(profile),
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { text?: string; prompt?: ChatPrompt | null; tool?: { id?: string; inputs?: string[] } | null; metrics?: MetricUpdate | null };
    if (!data.text?.trim()) return null;
    const tool = data.tool?.id ? { tool: data.tool.id as FeatureRun["tool"], inputs: data.tool.inputs ?? [] } : undefined;
    const metrics = data.metrics && Object.keys(data.metrics).length ? data.metrics : undefined;
    return { text: data.text.trim(), prompt: specificPrompt(data.prompt ?? undefined), ...(tool ? { tool } : {}), ...(metrics ? { metrics } : {}) };
  } catch {
    return null;
  }
}
