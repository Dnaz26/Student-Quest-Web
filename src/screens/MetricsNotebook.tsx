import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Clock3, GraduationCap, Mail, PenLine, Plus, Trophy, X, ClipboardCheck } from "lucide-react";
import { openPaywall, useIsPremium } from "@/components/Paywall";
import { saveHomeProfile } from "@/lib/account";
import { tierFor } from "@/lib/rank";
import { isSenior, recomputeScores, withScoringEvidence } from "@/lib/scoring";
import { metricsOf, recommenderScore, saveMetrics, testRows, visibleActivities, visibleClasses, visibleRecommenders } from "@/lib/update";
import { useOnboarding } from "@/onboarding/store";
import type { MetricActivity, MetricClass, MetricEssay, MetricRecommender, Profile } from "@/onboarding/types";
import "@/screens/metrics-notebook.css";

type Section = "Academics" | "Testing" | "Activities" | "Essays" | "Rec Letters";
type Draft = Record<string, string>;
const SECTIONS: Section[] = ["Academics", "Testing", "Activities", "Essays", "Rec Letters"];
const ICONS = { Academics: GraduationCap, Testing: ClipboardCheck, Activities: Trophy, Essays: PenLine, "Rec Letters": Mail };
const NEW = { Academics: "course", Testing: "test", Activities: "activity", Essays: "essay", "Rec Letters": "recommender" };
const ID = () => Math.random().toString(36).slice(2, 10);

function status(profile: Profile, section: Section): "complete" | "progress" | "empty" {
  const metrics = metricsOf(profile);
  if (section === "Academics") {
    const gpa = Boolean((profile.gpaUnweighted || profile.gpaWeighted).trim());
    const courses = visibleClasses(profile);
    return gpa && courses.some((course) => !!course.grade.trim()) ? "complete" : gpa || courses.length ? "progress" : "empty";
  }
  if (section === "Testing") return profile.testOptional || (testRows(profile).length && (profile.apTests.length || profile.ibTests.length)) ? "complete" : testRows(profile).length || profile.apTests.length || profile.ibTests.length ? "progress" : "empty";
  if (section === "Activities") return visibleActivities(profile).length ? "complete" : "empty";
  if (section === "Essays") {
    if (!isSenior(profile.grade)) return "empty";
    const entries = metrics.essays;
    return entries.some((essay) => essay.body.trim()) || metrics.commonApp.trim() ? "complete" : entries.length ? "progress" : "empty";
  }
  return visibleRecommenders(profile).some((person) => person.status === "Received" || person.status === "Complete") ? "complete" : visibleRecommenders(profile).length ? "progress" : "empty";
}

function items(profile: Profile, section: Section) {
  const metrics = metricsOf(profile);
  if (section === "Academics") return [{ id: "gpa", title: "GPA", detail: profile.gpaUnweighted || profile.gpaWeighted || "Missing" }, ...visibleClasses(profile).map((course) => ({ id: course.id, title: course.name, detail: course.grade || course.rigor }))];
  if (section === "Testing") return testRows(profile).map((test) => ({ id: test.id, title: test.test, detail: String(test.score) }));
  if (section === "Activities") return visibleActivities(profile).map((activity) => ({ id: activity.id, title: activity.title, detail: activity.role || "Member" }));
  if (section === "Essays") return [...metrics.essays.map((essay) => ({ id: essay.id, title: essay.title || "Untitled essay", detail: `${essay.body.trim().split(/\s+/).filter(Boolean).length} words` })), ...(metrics.commonApp.trim() && !metrics.essays.length ? [{ id: "common", title: "Common App", detail: "Saved draft" }] : [])];
  return visibleRecommenders(profile).map((person) => ({ id: person.id, title: person.name, detail: person.status || "Requested" }));
}

function makeDraft(profile: Profile, section: Section, id: string): Draft {
  const metrics = metricsOf(profile);
  if (section === "Academics") {
    if (id === "gpa") return { gpa: profile.gpaWeighted || profile.gpaUnweighted, scale: String(profile.gpaWeighted ? profile.gpaWeightedScale ?? 5 : profile.gpaUnweightedScale ?? 4), type: profile.gpaWeighted ? "weighted" : "unweighted" };
    const course = visibleClasses(profile).find((row) => row.id === id);
    return { name: course?.name || "", grade: course?.grade || "", rigor: course?.rigor || "Regular", teacher: course?.teacher || "" };
  }
  if (section === "Testing") { const row = testRows(profile).find((test) => test.id === id); return { test: row?.test || "SAT", score: row ? String(row.score) : "", date: "" }; }
  if (section === "Activities") { const row = visibleActivities(profile).find((activity) => activity.id === id); return { title: row?.title || "", role: row?.role || "", year: row?.year || "", hours: row?.hours || "", what: row?.what || "", impact: row?.impact || "" }; }
  if (section === "Essays") { const row = metrics.essays.find((essay) => essay.id === id); return { title: row?.title || metrics.essayTopic || "", body: row?.body || (id === "common" ? metrics.commonApp : "") }; }
  const row = visibleRecommenders(profile).find((person) => person.id === id);
  return { name: row?.name || "", did: row?.did || "", relationship: row?.relationship || "", status: row?.status || "Requested" };
}

function label(section: Section, id: string) {
  if (section === "Academics") return id === "gpa" ? "Add your GPA" : id === "course" ? "Add course" : "Edit course";
  return `${id === NEW[section] ? "Add" : "Edit"} ${section === "Rec Letters" ? "rec letter" : section === "Activities" ? "activity" : section === "Essays" ? "essay" : "test score"}`;
}

function validate(section: Section, id: string, draft: Draft): string {
  if (section === "Academics" && id === "gpa") {
    const n = Number(draft.gpa);
    if (!draft.gpa?.trim() || !Number.isFinite(n) || n < 0 || n > Number(draft.scale || "4.0")) return `Enter a GPA from 0 to ${draft.scale || "4.0"}.`;
  } else if (section === "Academics") { if (!draft.name?.trim()) return "Enter a course name."; }
  else if (section === "Testing") { const n = Number(draft.score); if (!draft.score?.trim() || !Number.isFinite(n) || n < (draft.test === "ACT" ? 1 : 400) || n > (draft.test === "ACT" ? 36 : 1600)) return draft.test === "ACT" ? "Enter an ACT score from 1 to 36." : "Enter an SAT score from 400 to 1600."; }
  else if (section === "Activities") { if (draft.title?.trim().length < 2 || !draft.what?.trim()) return "Enter an activity name and what you did."; }
  else if (section === "Essays") { if (!draft.title?.trim() || !draft.body?.trim()) return "Enter an essay title and draft."; }
  else if (!draft.name?.trim()) return "Enter the recommender's name.";
  return "";
}

function patchFor(profile: Profile, section: Section, id: string, draft: Draft): Partial<Profile> {
  const metrics = metricsOf(profile);
  if (section === "Academics" && id === "gpa") return draft.type === "weighted" ? { gpaWeighted: draft.gpa, gpaWeightedScale: Number(draft.scale) } : { gpaUnweighted: draft.gpa, gpaUnweightedScale: Number(draft.scale) };
  if (section === "Academics") {
    const old = visibleClasses(profile);
    const base = old.find((course) => course.id === id);
    const row: MetricClass = { id: base?.id || id, name: draft.name.trim(), grade: draft.grade, teacher: draft.teacher, rigor: draft.rigor as MetricClass["rigor"], kind: base?.kind || "Core", icon: base?.icon || "book", notes: base?.notes || "", complete: !!draft.grade, entries: draft.grade ? [...(base?.entries || []), { title: "Class grade", score: draft.grade, at: new Date().toISOString() }] : base?.entries || [] };
    const classes = base ? old.map((course) => course.id === id ? row : course) : [...old, row];
    return { metrics: { ...metrics, classes }, classes: classes.map((course) => ({ name: course.name, grade: course.grade, standing: course.rigor })) };
  }
  if (section === "Testing") {
    const old = metrics.tests;
    const test = draft.test as "SAT" | "ACT";
    const score = Number(draft.score);
    const row = { id, test, score };
    const tests = old.some((item) => item.id === id) ? old.map((item) => item.id === id ? row : item) : [...old, row];
    const best = Math.max(score, ...tests.filter((item) => item.test === test).map((item) => item.score));
    return { metrics: { ...metrics, tests }, [test === "SAT" ? "sat" : "act"]: String(best) };
  }
  if (section === "Activities") {
    const old = visibleActivities(profile);
    const base = old.find((item) => item.id === id);
    const row: MetricActivity = { id: base?.id || id, title: draft.title.trim(), role: draft.role, category: base?.category || "Activity", hours: draft.hours, year: draft.year, what: draft.what.trim(), impact: draft.impact, duration: base?.duration || "", photo: base?.photo || false };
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

export function MetricsNotebook() {
  const { hydrated, profile, update } = useOnboarding();
  const premium = useIsPremium();
  const [view, setView] = useState<"form" | "saved">("form");
  const [section, setSection] = useState<Section>("Academics");
  const [selected, setSelected] = useState("gpa");
  const [draft, setDraft] = useState<Draft>(() => makeDraft(profile, "Academics", "gpa"));
  const [baseline, setBaseline] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [highlight, setHighlight] = useState("");
  const [saving, setSaving] = useState(false);
  const initialized = useRef(false);
  const rows = useMemo(() => items(profile, section), [profile, section]);
  const counts = SECTIONS.map((name) => status(profile, name));
  const complete = counts.filter((item) => item === "complete").length;
  const dirty = baseline !== "" && JSON.stringify(draft) !== baseline;
  useEffect(() => {
    if (!hydrated || initialized.current) return;
    initialized.current = true;
    const next = makeDraft(profile, "Academics", "gpa");
    setDraft(next);
    setBaseline(JSON.stringify(next));
  }, [hydrated, profile]);

  function select(nextSection: Section, id: string) {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    const next = makeDraft(profile, nextSection, id);
    setView("form"); setSection(nextSection); setSelected(id); setDraft(next); setBaseline(JSON.stringify(next)); setError(""); setNotice("");
  }
  function change(key: string, value: string) { setDraft((current) => ({ ...current, [key]: value })); setError(""); }
  function cancel() { if (dirty && !window.confirm("Discard unsaved changes?")) return; const next = makeDraft(profile, section, selected); setDraft(next); setBaseline(JSON.stringify(next)); setError(""); }
  async function save() {
    if (profile.signedIn && !premium) { openPaywall(`Update your ${section.toLowerCase()} with Premium.`); return; }
    const issue = validate(section, selected, draft);
    if (issue) { setError(issue); return; }
    setSaving(true); setError("");
    const savedId = selected === NEW[section] ? ID() : selected;
    const patch = patchFor(profile, section, savedId, draft);
    const next = withScoringEvidence(profile, patch);
    const savedScores = recomputeScores(next);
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
    const stored = { ...next, savedScores, improvementSeries, rankTier: tierFor(savedScores.overall).name };
    try {
      if (profile.signedIn) { await saveHomeProfile(stored); await saveMetrics(stored); }
      update({ ...patch, improvementEvidence: next.improvementEvidence, savedScores, improvementSeries, rankTier: stored.rankTier });
      setSelected(savedId); setNotice("Saved successfully"); setHighlight(savedId); setBaseline(JSON.stringify(draft));
      window.setTimeout(() => setHighlight(""), 2500);
    } catch { setError("Could not save. Your edits are still here. Please try again."); }
    finally { setSaving(false); }
  }
  const locked = section === "Essays" && !isSenior(profile.grade);
  const savedRows = rows.filter((row) => row.id !== "gpa" || !!(profile.gpaUnweighted || profile.gpaWeighted).trim());
  const descriptions: Record<Section, string> = { Academics: "Your grades and coursework.", Testing: "Keep your test scores in one place.", Activities: "Share what you do beyond the classroom.", Essays: "Keep your ideas and writing together.", "Rec Letters": "Manage your recommenders and request status." };
  const Icon = ICONS[section];
  return <main className="sq-notebook-page sq-metrics-form-first">
    <header className="sq-notebook-head"><div><h1>Update your profile</h1><p className="sq-metrics-subtitle">Add your details. Keep everything in one place.</p></div><div className="sq-notebook-progress" aria-label={`${complete} of 5 complete`}><span className="sq-notebook-segments">{counts.map((item, index) => <i key={index} className={item === "complete" ? "on" : ""} />)}</span><b>{complete} of 5 complete</b></div></header>
    <div className="sq-notebook-tabs" role="tablist" aria-label="Metrics sections">{SECTIONS.map((name) => { const SIcon = ICONS[name]; const state = status(profile, name); const StateIcon = state === "complete" ? Check : state === "progress" ? Clock3 : X; return <button key={name} type="button" role="tab" disabled={saving} aria-selected={section === name} className={`sq-notebook-tab ${section === name ? "selected" : ""} ${state}`} onClick={() => select(name, name === "Academics" ? "gpa" : items(profile, name)[0]?.id || NEW[name])}><span className="sq-notebook-tab-title"><SIcon size={25}/><strong>{name}</strong></span><span className="sq-notebook-tab-status"><StateIcon size={16}/>{state === "complete" ? "Complete" : state === "progress" ? "In progress" : "Not started"}</span></button>; })}</div>
    <div className="sq-metrics-workspace">
      <header className="sq-metrics-workspace-head"><div><h2>{section}</h2><p>{descriptions[section]}</p></div><div className="sq-metrics-modes" aria-label="Entry views"><button type="button" aria-pressed={view === "form"} onClick={() => setView("form")}>Add or update</button><button type="button" aria-pressed={view === "saved"} onClick={() => setView("saved")}>Saved entries ({savedRows.length})</button></div></header>
      {view === "saved" ? <section className="sq-metrics-saved" aria-label={`Saved ${section.toLowerCase()}`}><div className="sq-metrics-saved-head"><h3>Saved {section.toLowerCase()}</h3><button disabled={saving || locked} type="button" onClick={() => select(section, NEW[section])}><Plus size={17}/>Add {NEW[section]}</button></div>
        {savedRows.length ? <div className="sq-notebook-rows">{savedRows.map((row) => <button type="button" key={row.id} disabled={saving} className={`sq-notebook-row ${highlight === row.id ? "recent" : ""}`} onClick={() => select(section, row.id)}><Icon size={22}/><span><strong>{row.title}</strong><small>{row.detail}</small></span><PenLine size={17}/><b>Edit</b></button>)}</div> : <p className="sq-notebook-empty">{locked ? "Essays unlock in senior year." : `No saved entries yet. Add your first ${NEW[section]} to get started.`}</p>}
      </section> : <section className="sq-notebook-editor">
        {section === "Academics" && <div className="sq-metrics-entry-types"><button type="button" disabled={saving} aria-pressed={selected === "gpa"} onClick={() => select(section, "gpa")}>GPA</button><button type="button" disabled={saving} aria-pressed={selected !== "gpa"} onClick={() => select(section, "course")}>Course</button></div>}
        <h3 className="sq-metrics-form-title">{section === "Academics" && selected === "gpa" ? "Your GPA" : label(section, selected)}</h3><p className="sq-metrics-form-help">{section === "Academics" && selected === "gpa" ? "Use the GPA shown on your transcript." : "Add your information below. You can return to edit it anytime."}</p><fieldset disabled={saving} className="sq-notebook-fields">
        {section === "Academics" && selected === "gpa" ? <><Field title="GPA" value={draft.gpa} onChange={(v)=>change("gpa",v)} type="number" placeholder="3.80"/><Field title="Grading scale" value={draft.scale} onChange={(v)=>change("scale",v)} choices={["4","5","6","100"]}/><div className="sq-notebook-control sq-notebook-wide"><span>GPA type</span><div className="sq-notebook-radio">{["unweighted","weighted"].map((v)=><label key={v}><input type="radio" name="gpa-type" checked={draft.type===v} onChange={()=>{setDraft((current)=>({...current,type:v,gpa:v === "weighted" ? profile.gpaWeighted : profile.gpaUnweighted,scale:String(v === "weighted" ? profile.gpaWeightedScale ?? 5 : profile.gpaUnweightedScale ?? 4)}));setError("");}}/>{v[0].toUpperCase()+v.slice(1)}</label>)}</div></div></> : null}
        {section === "Academics" && selected !== "gpa" ? <><Field title="Course name" value={draft.name} onChange={(v)=>change("name",v)}/><Field title="Grade" value={draft.grade} onChange={(v)=>change("grade",v)} choices={["","A+","A","A-","B+","B","B-","C+","C","D","F"]}/><Field title="Rigor" value={draft.rigor} onChange={(v)=>change("rigor",v)} choices={["Regular","Honors","AP"]}/><Field title="Teacher" value={draft.teacher} onChange={(v)=>change("teacher",v)}/></> : null}
        {section === "Testing" ? <><Field title="Test" value={draft.test} onChange={(v)=>change("test",v)} choices={["SAT","ACT"]}/><Field title="Total / Composite score" value={draft.score} onChange={(v)=>change("score",v)} type="number" placeholder={draft.test === "ACT" ? "34" : "1530"}/></> : null}
        {section === "Activities" ? <><Field title="Activity name" value={draft.title} onChange={(v)=>change("title",v)}/><Field title="Role" value={draft.role} onChange={(v)=>change("role",v)}/><Field title="Grades / Years" value={draft.year} onChange={(v)=>change("year",v)}/><Field title="Hours per week" value={draft.hours} onChange={(v)=>change("hours",v)}/><Field title="What you did" value={draft.what} onChange={(v)=>change("what",v)}/><Field title="Impact" value={draft.impact} onChange={(v)=>change("impact",v)}/></> : null}
        {section === "Essays" ? !isSenior(profile.grade) ? <p className="sq-notebook-empty">Essays unlock in senior year.</p> : <><Field title="Essay title" value={draft.title} onChange={(v)=>change("title",v)}/><label className="sq-notebook-control sq-notebook-wide"><span>Writing draft</span><textarea value={draft.body} onChange={(e)=>change("body",e.target.value)} rows={5}/></label></> : null}
        {section === "Rec Letters" ? <><Field title="Recommender" value={draft.name} onChange={(v)=>change("name",v)}/><Field title="What you did for them" value={draft.did} onChange={(v)=>change("did",v)}/><Field title="Relationship" value={draft.relationship} onChange={(v)=>change("relationship",v)}/><Field title="Request status" value={draft.status} onChange={(v)=>change("status",v)} choices={["Requested","Received","Complete"]}/></> : null}
      </fieldset>{error && <p className="sq-notebook-error" role="alert">{error}</p>}{notice && !error && <p className="sq-notebook-notice" role="status">{notice}</p>}<div className="sq-notebook-actions"><p>Only saved changes appear in your profile.</p><button type="button" onClick={cancel} disabled={saving}>Cancel</button><button type="button" onClick={save} disabled={saving || (section === "Essays" && !isSenior(profile.grade))}>{saving ? "Saving…" : section === "Academics" && selected === "gpa" ? "Save GPA" : "Save entry"}</button></div></section>}
    </div>
  </main>;
}

function Field({title,value,onChange,choices,type="text",placeholder}: {title:string;value:string;onChange:(value:string)=>void;choices?:string[];type?:string;placeholder?:string}) {
  return <label className="sq-notebook-control"><span>{title}</span>{choices ? <select value={value || choices[0]} onChange={(e)=>onChange(e.target.value)}>{choices.map((choice)=><option key={choice} value={choice}>{choice || "Select"}</option>)}</select> : <input type={type} value={value || ""} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder}/>}</label>;
}
