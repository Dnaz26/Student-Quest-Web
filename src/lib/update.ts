import { getSupabase } from "@/lib/supabase";
import { displayedScores } from "@/lib/scoring";
import {
  emptyMetrics,
  type MetricActivity,
  type MetricClass,
  type MetricRecommender,
  type MetricsLog,
  type Profile,
} from "@/onboarding/types";

export function metricsOf(profile: Profile): MetricsLog {
  const raw = profile.metrics;
  if (!raw || typeof raw !== "object") return emptyMetrics();
  return {
    classes: Array.isArray(raw.classes) ? raw.classes : [],
    tests: Array.isArray(raw.tests) ? raw.tests : [],
    activities: Array.isArray(raw.activities) ? raw.activities : [],
    essays: Array.isArray(raw.essays) ? raw.essays : [],
    commonApp: typeof raw.commonApp === "string" ? raw.commonApp : "",
    essayTopic: typeof raw.essayTopic === "string" ? raw.essayTopic : "",
    recommenders: Array.isArray(raw.recommenders) ? raw.recommenders : [],
  };
}

export function greetingLine(profile: Profile, now = new Date()): string {
  const first = (profile.firstName || profile.name || "").trim().split(/\s+/)[0] ?? "";
  if (!first) return "Good evening!";
  const hour = now.getHours();
  const day = hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
  return `${day} ${first}!`;
}

export function bandColor(score: number): string {
  if (score >= 90) return "#3dde8a";
  if (score >= 65) return "#f5c451";
  return "#ff5d73";
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.trunc(value)));
}

export function visibleClasses(profile: Profile): MetricClass[] {
  const saved = metricsOf(profile).classes;
  if (saved.length) return saved;
  return profile.classes
    .filter((slot) => slot.name.trim())
    .map((slot, index) => ({
      id: `slot-${index}-${slot.name}`,
      name: slot.name,
      kind: /elective/i.test(slot.standing) ? "Elective" : "Core",
      icon: "book",
      grade: slot.grade,
      teacher: "",
      rigor: /ap|ib/i.test(`${slot.name} ${slot.standing}`) ? "AP" : /honor/i.test(`${slot.name} ${slot.standing}`) ? "Honors" : "Regular",
      notes: "",
      complete: false,
      entries: slot.grade.trim() ? [{ title: "Class grade", score: slot.grade.trim(), at: "" }] : [],
    }));
}

export function visibleActivities(profile: Profile): MetricActivity[] {
  const saved = metricsOf(profile).activities;
  if (saved.length) return saved;
  return profile.activityCards
    .filter((card) => card.name.trim())
    .map((card, index) => ({
      id: `card-${index}`,
      title: card.name,
      role: card.role,
      category: "Activity",
      hours: "",
      year: card.duration ? `${card.duration} ${card.unit}` : "",
      what: "",
      impact: card.impact,
      duration: card.duration,
      photo: false,
    }));
}

export function visibleRecommenders(profile: Profile): MetricRecommender[] {
  const saved = metricsOf(profile).recommenders;
  if (saved.length) return saved;
  return profile.letters
    .filter((letter) => letter.name.trim())
    .map((letter, index) => ({
      id: `letter-${index}`,
      name: letter.name,
      did: letter.how,
      relationship: letter.impact,
      status: "Requested",
    }));
}

export function activityMatches(activity: MetricActivity, filter: "All Activities" | "Leadership" | "Service"): boolean {
  if (filter === "All Activities") return true;
  const role = activity.role.toLowerCase();
  const category = activity.category.toLowerCase();
  if (filter === "Leadership") return /leader|president|captain|founder/.test(role);
  return /service/.test(category) || /volunteer/.test(role);
}

function numberIn(value: string, low: number, high: number): boolean {
  const score = Number(value);
  return Number.isFinite(score) && score >= low && score <= high;
}

export function superscore(profile: Profile, test: "SAT" | "ACT"): number | null {
  const logged = metricsOf(profile)
    .tests.filter((row) => row.test === test)
    .map((row) => row.score);
  const base = test === "SAT" ? profile.sat : profile.act;
  const onboard = numberIn(base, test === "SAT" ? 400 : 1, test === "SAT" ? 1600 : 36) ? Number(base) : null;
  const all = onboard == null ? logged : [...logged, onboard];
  if (!all.length) return null;
  return Math.max(...all);
}

export function testFill(profile: Profile): number {
  const sat = superscore(profile, "SAT") != null;
  const act = superscore(profile, "ACT") != null;
  return (Number(sat) + Number(act)) / 2;
}

export function testRows(profile: Profile): { id: string; test: "SAT" | "ACT"; score: number }[] {
  const logged = metricsOf(profile).tests;
  const extras: { id: string; test: "SAT" | "ACT"; score: number }[] = [];
  if (numberIn(profile.sat, 400, 1600) && !logged.some((row) => row.test === "SAT" && row.score === Number(profile.sat))) {
    extras.push({ id: "onboard-sat", test: "SAT", score: Number(profile.sat) });
  }
  if (numberIn(profile.act, 1, 36) && !logged.some((row) => row.test === "ACT" && row.score === Number(profile.act))) {
    extras.push({ id: "onboard-act", test: "ACT", score: Number(profile.act) });
  }
  return [...logged].reverse().concat(extras);
}

export function essayScreenScore(profile: Profile): number {
  const saved = clampScore(displayedScores(profile).essay);
  const words = metricsOf(profile).commonApp.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(100, Math.max(saved, words));
}

export function essayFallback(profile: Profile): string {
  const topic = metricsOf(profile).essayTopic.trim();
  if (topic) return topic;
  try {
    const raw = localStorage.getItem("sq-counseling-tools-v1");
    const tools = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    const essay = tools.essays ?? tools.essay;
    return collectText(essay).slice(0, 8).join("\n\n");
  } catch {
    return "";
  }
}

function collectText(value: unknown, found: string[] = []): string[] {
  if (typeof value === "string" && value.trim().length > 1) found.push(value.trim());
  else if (Array.isArray(value)) value.forEach((item) => collectText(item, found));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collectText(item, found));
  return found;
}

export function recommenderScore(did: string, relationship: string): number {
  const text = relationship.trim();
  const years = Number(text.match(/(\d+(?:\.\d+)?)\s*years?/)?.[1] ?? 0);
  const months = Number(text.match(/(\d+(?:\.\d+)?)\s*months?/)?.[1] ?? 0);
  const words = text.split(/\s+/).filter(Boolean).length;
  const length = Math.min(100, Math.round(years * 20 + months * 1.5 + Math.min(40, words * 3)));
  const strength = /mentor|close|trust|strong|known|recommend|outstanding|exceptional|care|support/i.test(text) ? 90 : Math.min(70, words * 8);
  const specific = Math.min(100, did.trim().split(/\s+/).filter(Boolean).length * 10);
  if (!text && !did.trim()) return 0;
  return Math.round((length + strength + specific) / 3);
}

export function previewCount(profile: Profile, category: "Academics" | "Testing" | "Activities" | "Essays" | "Rec Letters"): string {
  if (category === "Academics") {
    const courses = visibleClasses(profile).length;
    const gpa = profile.gpaUnweighted.trim();
    return `${courses} courses · ${gpa || "No"} GPA`;
  }
  if (category === "Testing") return `${testRows(profile).length} test records`;
  if (category === "Activities") return `${visibleActivities(profile).length} activities`;
  if (category === "Essays") {
    const metrics = metricsOf(profile);
    const count = metrics.essays.length + (metrics.commonApp.trim() || metrics.essayTopic.trim() ? 1 : 0);
    return `${count} essays`;
  }
  return `${visibleRecommenders(profile).length} recommenders`;
}

export async function saveMetrics(profile: Profile): Promise<void> {
  if (!profile.signedIn) return;
    const { data } = await getSupabase().auth.getUser();
    const userId = data.user?.id;
    if (!userId) throw new Error("Sign in expired");
    const { error } = await getSupabase().from("studentquest_tab_snapshots").upsert(
      {
        user_id: userId,
        snapshot_key: "update",
        payload: {
          metrics: metricsOf(profile),
          classes: profile.classes,
          sat: profile.sat,
          act: profile.act,
          activity_cards: profile.activityCards,
          essay_ratings: profile.essayRatings,
          letters: profile.letters,
          gpa_unweighted: profile.gpaUnweighted,
        },
      },
      { onConflict: "user_id,snapshot_key" },
    );
    if (error) throw error;
}
