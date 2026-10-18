import type { ChatPrompt } from "@/lib/counseling";
import { specificPrompt, type QuestyTurn } from "@/lib/questyChat";
import type { FeatureRun } from "@/lib/questyTools";
import { visibleActivities, visibleClasses } from "@/lib/update";
import type { Profile } from "@/onboarding/types";

export function questyContext(profile: Profile) {
  return {
    name: profile.firstName || profile.name,
    grade: profile.grade,
    school: profile.school,
    major: profile.major,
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
    })),
    essayTopic: profile.metrics?.essayTopic ?? "",
    income: profile.income,
  };
}

export async function askQuesty(
  profile: Profile,
  text: string,
  history: { role: "user" | "questy"; text: string; prompt?: ChatPrompt }[],
): Promise<(QuestyTurn & { tool?: FeatureRun }) | null> {
  try {
    const response = await fetch("/api/questy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        history: history.slice(-8).map((message) => ({ role: message.role, text: message.text })),
        profile: questyContext(profile),
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { text?: string; prompt?: ChatPrompt | null; tool?: { id?: string; inputs?: string[] } | null };
    if (!data.text?.trim()) return null;
    const tool = data.tool?.id ? { tool: data.tool.id as FeatureRun["tool"], inputs: data.tool.inputs ?? [] } : undefined;
    return { text: data.text.trim(), prompt: specificPrompt(data.prompt ?? undefined), ...(tool ? { tool } : {}) };
  } catch {
    return null;
  }
}
