import { metricsOf, recommenderScore, testRows, visibleActivities, visibleClasses, visibleRecommenders } from "./update";
import type { MetricActivity, MetricClass, MetricEssay, MetricRecommender, Profile } from "@/onboarding/types";
import type { MetricSection as Section, MetricDraft as Draft } from "./metricsValidation";

export function patchFor(profile: Profile, section: Section, id: string, draft: Draft): Partial<Profile> {
  const metrics = metricsOf(profile);
  if (section === "Academics" && id === "gpa") return draft.type === "weighted" ? { gpaWeighted: draft.gpa, gpaWeightedScale: Number(draft.scale) } : { gpaUnweighted: draft.gpa, gpaUnweightedScale: Number(draft.scale) };
  if (section === "Academics") {
    const old = visibleClasses(profile);
    const base = old.find((course) => course.id === id);
    const row: MetricClass = { schoolYear: draft.schoolYear || base?.schoolYear, id: base?.id || id, name: draft.name.trim(), grade: draft.grade, teacher: draft.teacher, rigor: draft.rigor as MetricClass["rigor"], kind: base?.kind || "Core", icon: base?.icon || "book", notes: base?.notes || "", complete: !!draft.grade, entries: draft.grade && draft.grade !== base?.grade ? [...(base?.entries || []), { title: "Class grade", score: draft.grade, at: new Date().toISOString() }] : base?.entries || [] };
    const classes = base ? old.map((course) => course.id === id ? row : course) : [...old, row];
    return { apCourseCount: Math.max(profile.apCourseCount, classes.filter(c => c.rigor === "AP").length), metrics: { ...metrics, classes }, classes: classes.map((course) => ({ name: course.name, grade: course.grade, standing: course.rigor })) };
  }
  if (section === "Testing") {
    const old = [...testRows(profile),...metrics.tests.filter(t=>t.practice)];
    const test = draft.test as "SAT" | "ACT";
    const score = Number(draft.score);
    const row = { id, test, score, ...(draft.source==="Practice"?{practice:true}:{}) };
    const tests = old.some((item) => item.id === id) ? old.map((item) => item.id === id ? row : item) : [...old, row];
    const best = (kind: "SAT" | "ACT") => { const values = tests.filter(item => !("practice" in item && item.practice) && item.test === kind).map(item => item.score); return values.length ? String(Math.max(...values)) : ""; };
    return { metrics: { ...metrics, tests }, sat: best("SAT"), act: best("ACT") };
  }
  if (section === "Activities") {
    const old = visibleActivities(profile);
    const base = old.find((item) => item.id === id);
    const row: MetricActivity = { id: base?.id || id, title: draft.title.trim(), role: draft.role, category: draft.category || base?.category || "Activity", hours: draft.hours, year: draft.year, what: draft.what.trim(), impact: draft.impact, duration: draft.duration || base?.duration || "", photo: base?.photo || false };
    const activities = base ? old.map((item) => item.id === id ? row : item) : [...old, row];
    return { metrics: { ...metrics, activities }, activityCards: activities.map((item) => ({ name: item.title, role: item.role || "Member", impact: item.impact, duration: item.duration, unit: "years" as const })) };
  }
  if (section === "Essays") {
    const old = metrics.essays;
    const base = old.find((item) => item.id === id);
    const row: MetricEssay = { id: base?.id || id, title: draft.title.trim(), body: draft.body.trim(), ratings: base?.ratings || [0, 0, 0, 0, 0, 0] };
    const essays = base ? old.map((item) => item.id === id ? row : item) : [...old, row];
    return { metrics: { ...metrics, essays, commonApp: draft.body.trim(), essayTopic: draft.title.trim() } };
  }
  const old = visibleRecommenders(profile);
  const base = old.find((person) => person.id === id);
  const row: MetricRecommender = { id: base?.id || id, name: draft.name.trim(), did: draft.did, relationship: draft.relationship, status: draft.status };
  const recommenders = base ? old.map((person) => person.id === id ? row : person) : [...old, row];
  return { metrics: { ...metrics, recommenders }, letters: recommenders.map((person) => ({ name: person.name, how: person.did, impact: person.relationship, score: recommenderScore(person.did, person.relationship) })) };
}
