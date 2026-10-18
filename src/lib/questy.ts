export const WEEKLY_TITLE = "💬 Hey! How was your week?";
export const WEEKLY_BODY = "Let's catch up — any new grades, clubs, or wins to share? I'm here to help you keep growing.";
export const CHECKIN_KEY = "questy.last.weekly.checkin";

export const WEEKLY_PROMPTS = [
  "How was your week? Any new grades or test scores to share?",
  "Did anything exciting happen at school this week?",
  "Join any new clubs or activities lately?",
  "How are your classes going? Any wins or challenges?",
  "What's one thing you're proud of from this week?",
  "Any college-related updates to share with me?",
];

export const SUGGESTIONS: { title: string; message: string }[] = [
  { title: "Improve My OVR", message: "Help me improve my overall OVR score. What should I focus on first based on my profile?" },
  { title: "Dream Schools", message: "Help me build a balanced dream school list with reach, target, and safety options." },
  { title: "Essay Feedback", message: "I want feedback on my college essay. What makes a strong personal statement?" },
  { title: "Find Colleges", message: "Help me find colleges that match my goals, budget, and location preferences." },
  { title: "Scholarships", message: "What scholarships should I target based on my profile and dream schools?" },
  { title: "Application Help", message: "Walk me through what I should focus on next in my college application process." },
  { title: "Weekly Check-in", message: "Let's catch up! How was my week and is there anything new I should add to my profile?" },
  { title: "Motivate Me", message: "Give me some motivation to keep working hard on my college applications!" },
];

export const METRIC_KEYS = {
  ovr: "questy.last.ovr",
  academics: "questy.last.academics",
  testing: "questy.last.testing",
  extracurriculars: "questy.last.extracurriculars",
} as const;

export type MetricSnapshot = {
  ovr: number;
  academics: number;
  testing: number;
  extracurriculars: number;
};

export type MetricAlert = {
  metric: string;
  delta: number;
  title: string;
  body: string;
};

const METRIC_LABELS: Record<keyof MetricSnapshot, string> = {
  ovr: "OVR",
  academics: "Academics",
  testing: "Testing",
  extracurriculars: "Extracurriculars",
};

export function weekOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1);
  const elapsed = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return Math.floor((elapsed + start.getDay()) / 7) + 1;
}

export function weeklyPromptIndex(week: number): number {
  const mod = ((Math.trunc(week) % 6) + 6) % 6;
  return mod === 0 ? 5 : mod - 1;
}

export function weeklyPrompt(date: Date): string {
  return WEEKLY_PROMPTS[weeklyPromptIndex(weekOfYear(date))];
}

export function weeklyDue(now: Date, last: number | null): boolean {
  if (last == null || !Number.isFinite(last)) return true;
  return now.getTime() - last >= 7 * 24 * 60 * 60 * 1000;
}

export function latestSaturdayAfternoon(now: Date): Date {
  const at = new Date(now);
  const back = (at.getDay() + 1) % 7;
  at.setDate(at.getDate() - back);
  at.setHours(16, 30, 0, 0);
  if (at.getTime() > now.getTime()) at.setDate(at.getDate() - 7);
  return at;
}

export function suggestionIndex(date: Date): number {
  const weekday = date.getDay() + 1;
  return (Math.floor(date.getHours() / 3) + weekday) % SUGGESTIONS.length;
}

export function metricAlert(previous: Partial<Record<keyof MetricSnapshot, number | null>>, next: MetricSnapshot): MetricAlert | null {
  const changes: { metric: string; delta: number }[] = [];
  for (const key of Object.keys(METRIC_LABELS) as (keyof MetricSnapshot)[]) {
    const last = previous[key];
    if (last == null || !Number.isFinite(last)) continue;
    const delta = Math.round(next[key] - last);
    if (Math.abs(delta) >= 5) changes.push({ metric: METRIC_LABELS[key], delta });
  }
  if (!changes.length) return null;
  changes.sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));
  const biggest = changes[0];
  const points = Math.abs(biggest.delta);
  if (biggest.delta > 0) {
    return {
      metric: biggest.metric,
      delta: biggest.delta,
      title: `📈 Nice work! Your ${biggest.metric} went up!`,
      body: `+${points} points! Let's chat about what you did right and how to keep this momentum going.`,
    };
  }
  return {
    metric: biggest.metric,
    delta: biggest.delta,
    title: `💙 I noticed a change in your ${biggest.metric}`,
    body: `Down ${points} points — no stress, let's figure out what happened and get you back on track.`,
  };
}
