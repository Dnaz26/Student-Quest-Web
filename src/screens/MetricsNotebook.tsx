import { AP_COURSES } from "@/onboarding/apCatalog";
import { patchFor } from "@/lib/metricsEntry";
import { numberError, validateMetricsDraft } from "@/lib/metricsValidation";
import { celebrateSavedScore } from "@/lib/scoreCelebration";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, Clock3, GraduationCap, Mail, PenLine, Plus, Trophy, X, ClipboardCheck, Bookmark, BookOpen } from "lucide-react";
import { openPaywall, useIsPremium } from "@/components/Paywall";
import { saveHomeProfile } from "@/lib/account";
import { tierFor } from "@/lib/rank";
import { displayedScores, isSenior, recomputeScores, withScoringEvidence } from "@/lib/scoring";
import { metricsOf, saveMetrics, testRows, visibleActivities, visibleClasses, visibleRecommenders } from "@/lib/update";
import { useOnboarding } from "@/onboarding/store";
import type { Profile } from "@/onboarding/types";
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
    return gpa ? "complete" : courses.length ? "progress" : "empty";
  }
  if (section === "Testing") return profile.testOptional || testRows(profile).length || profile.apTests.length || profile.ibTests.length ? "complete" : "empty";
  if (section === "Activities") return visibleActivities(profile).length ? "complete" : "empty";
  if (section === "Essays") {
    if (!isSenior(profile.grade)) return "empty";
    const entries = metrics.essays;
    return entries.some((essay) => essay.body.trim()) || metrics.commonApp.trim() ? "complete" : entries.length ? "progress" : "empty";
  }
  return visibleRecommenders(profile).length ? "complete" : "empty";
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
    if (id === "gpa") return { gpa: profile.gpaWeighted || profile.gpaUnweighted, scale: String(profile.gpaWeighted ? profile.gpaWeightedScale ?? 5 : 4), type: profile.gpaWeighted ? "weighted" : "unweighted" };
    const course = visibleClasses(profile).find((row) => row.id === id);
    return { schoolYear: course?.schoolYear || "", name: course?.name || "", grade: course?.grade || "", rigor: course?.rigor || "Regular", teacher: course?.teacher || "" };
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

  function select(nextSection: Section, id: string, ap = false) {
    if (dirty && !window.confirm("Discard unsaved changes?")) return;
    const next = makeDraft(profile, nextSection, id);
    if (ap) next.rigor = "AP";
    setView("form"); setSection(nextSection); setSelected(id); setDraft(next); setBaseline(JSON.stringify(next)); setError(""); setNotice("");
  }
  function change(key: string, value: string) { setDraft((current) => ({ ...current, [key]: value })); setError(""); setNotice(""); }
  const isAP = section === "Academics" && selected !== "gpa" && draft.rigor === "AP";
  const courses = visibleClasses(profile).filter(c => (c.rigor === "AP") === isAP);
  function cancel() { select(section,selected,isAP); }
  async function save() {
    if (saving || !hydrated) return;
    if (section === "Essays" && !isSenior(profile.grade)) return;
    if (isAP && !draft.schoolYear) return setError("Choose a school year.");
    if (isAP && courses.some(c => c.id !== selected && c.name === draft.name && c.schoolYear === draft.schoolYear))
      return setError("This AP class is already saved for that year.");
    const issue = validateMetricsDraft(section, selected, draft);
    if (issue) { setError(issue); return; }
    if (profile.signedIn && !premium) { openPaywall(`Update your ${section.toLowerCase()} with Premium.`); return; }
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
      celebrateSavedScore(displayedScores(profile).overall, savedScores.overall);
      setSelected(savedId); setNotice("Saved successfully"); setHighlight(savedId); setBaseline(JSON.stringify(draft));
      window.setTimeout(() => setHighlight(""), 2500);
    } catch { setError("Could not save. Your edits are still here. Please try again."); }
    finally { setSaving(false); }
  }
  const locked = section === "Essays" && !isSenior(profile.grade);
  const savedRows = rows.filter((row) => row.id !== "gpa" || !!(profile.gpaUnweighted || profile.gpaWeighted).trim());
  const descriptions: Record<Section, string> = { Academics: "Your grades and coursework.", Testing: "Keep your test scores in one place.", Activities: "Share what you do beyond the classroom.", Essays: "Keep your ideas and writing together.", "Rec Letters": "Manage your recommenders and request status." };
  const Icon = ICONS[section];
  return <main className="sq-notebook-page sq-metrics-form-first sq-metrics-glass">
    <h1 className="sq-page-title">Metrics</h1>
    <section className="sq-progress-panel">
      <div className="sq-clipboard" aria-hidden="true"/>
      <div><small>YOUR PROFILE</small><h2>Your Progress</h2>{complete} of 5 complete
        <div className="sq-steps" aria-hidden="true">{SECTIONS.map((name,i)=><span key={name}>{i<complete && <Check size={17}/>}</span>)}</div>
      </div>
      <div className="sq-tasks"><h3>Questy Checklist</h3>
        {SECTIONS.map((name,i)=>{
          const blocked = name==="Essays" && !isSenior(profile.grade);
          const done = counts[i]==="complete";
          const task = ["Add your GPA",profile.testOptional ? "Test optional" : "Add a test score","Add an activity",blocked ? "Essays unlock senior year" : "Add an essay draft","Add a recommender"][i];
          return <button key={name} disabled={saving || blocked} onClick={()=>select(name,name==="Academics"?"gpa":items(profile,name)[0]?.id || NEW[name])}>
            <span aria-label={done?"Complete":"Incomplete"}>{done && <Check size={15}/>}</span>{task}
          </button>;
        })}
      </div>
    </section>
    <div className="sq-notebook-tabs" role="tablist" aria-label="Metrics sections">{SECTIONS.map((name) => {  const state = status(profile, name); const StateIcon = state === "complete" ? Check : state === "progress" ? Clock3 : X; return <button key={name} type="button" role="tab" disabled={saving} aria-selected={section === name} className={`sq-notebook-tab ${section === name ? "selected" : ""} ${state}`} onClick={() => select(name, name === "Academics" ? "gpa" : items(profile, name)[0]?.id || NEW[name])}><span className="sq-notebook-tab-title"><strong>{name}</strong></span><span className="sq-notebook-tab-status"><StateIcon size={16}/>{state === "complete" ? "Complete" : state === "progress" ? "In progress" : name==="Essays" && !isSenior(profile.grade) ? "Locked" : "Not reported"}</span></button>; })}</div>
    <div className="sq-metrics-workspace">
      <header className="sq-metrics-workspace-head"><div><h2>{section}</h2><p>{descriptions[section]}</p></div><div className="sq-metrics-modes" aria-label="Entry views"><button type="button" disabled={saving} aria-pressed={view === "saved"} onClick={() => setView(view === "saved" ? "form" : "saved")}><Bookmark size={18}/>{view === "saved" ? "Back to editor" : `Saved entries (${savedRows.length})`}</button></div></header>
      {view === "saved" ? <section className="sq-metrics-saved" aria-label={`Saved ${section.toLowerCase()}`}><div className="sq-metrics-saved-head"><h3>Saved {section.toLowerCase()}</h3><button disabled={saving || locked} type="button" onClick={() => select(section, NEW[section])}><Plus size={17}/>Add {NEW[section]}</button></div>
        {savedRows.length ? <div className="sq-notebook-rows">{savedRows.map((row) => <button type="button" key={row.id} disabled={saving} className={`sq-notebook-row ${highlight === row.id ? "recent" : ""}`} onClick={() => select(section, row.id)}><Icon size={22}/><span><strong>{row.title}</strong><small>{row.detail}</small></span><PenLine size={17}/><b>Edit</b></button>)}</div> : <p className="sq-notebook-empty">{locked ? "Essays unlock in senior year." : `No saved entries yet. Add your first ${NEW[section]} to get started.`}</p>}
      </section> : <section className="sq-notebook-editor">
        {section === "Academics" && <div className="sq-metrics-entry-types"><button type="button" disabled={saving} aria-pressed={selected === "gpa"} onClick={() => select(section, "gpa")}>GPA</button><button type="button" disabled={saving} aria-pressed={selected !== "gpa" && !isAP} onClick={() => select(section, "course")}>Courses</button><button type="button" disabled={saving} aria-pressed={isAP} onClick={()=>select(section,"course",true)}>AP Classes</button></div>}
        <h3 className="sq-metrics-form-title">{section === "Academics" && selected === "gpa" ? "Your GPA" : isAP ? (selected==="course"?"Add AP class":"Edit AP class") : label(section, selected)}</h3><p className="sq-metrics-form-help">{section === "Academics" && selected === "gpa" ? "Unweighted GPA: 0–4. Weighted GPA: use your transcript’s grading scale." : "Add your information below. You can return to edit it anytime."}</p><fieldset disabled={saving} className="sq-notebook-fields">
        {section === "Academics" && selected === "gpa" ? <><Field title="GPA" value={draft.gpa} onChange={(v)=>change("gpa",v)} type="number" min={0} max={Number(draft.scale || 4)} step={0.01} placeholder="3.80"/><Field title="Grading scale" value={draft.scale} onChange={(v)=>change("scale",v)} choices={draft.type === "weighted" ? ["4","5","6","100"] : ["4"]}/><div className="sq-notebook-control sq-notebook-wide"><span>GPA type</span><div className="sq-notebook-radio">{["unweighted","weighted"].map((v)=><label key={v}><input type="radio" name="gpa-type" checked={draft.type===v} onChange={()=>{setDraft((current)=>({...current,type:v,gpa:v === "weighted" ? profile.gpaWeighted : profile.gpaUnweighted,scale:String(v === "weighted" ? profile.gpaWeightedScale ?? 5 : 4)}));setError("");}}/>{v[0].toUpperCase()+v.slice(1)}</label>)}</div></div></> : null}
        {section === "Academics" && selected !== "gpa" ? <><Field title={isAP?"AP class":"Course name"} choices={isAP ? Array.from(new Set(["",...AP_COURSES.map(c=>c.name),draft.name])) : undefined} value={draft.name} onChange={(v)=>change("name",v)}/><Field title="Grade" value={draft.grade} onChange={(v)=>change("grade",v)} choices={["","A+","A","A-","B+","B","B-","C+","C","C-","D+","D","D-","F"]}/>{isAP ? <Field title="School year" choices={["","Freshman","Sophomore","Junior","Senior"]} value={draft.schoolYear} onChange={v=>change("schoolYear",v)}/> : <Field title="Rigor" value={draft.rigor} onChange={(v)=>change("rigor",v)} choices={["Regular","Honors"]}/>}<Field title="Teacher (optional)" value={draft.teacher} onChange={(v)=>change("teacher",v)}/></> : null}
        {section === "Testing" ? <><Field title="Test" value={draft.test} onChange={(v)=>change("test",v)} choices={["SAT","ACT"]}/><Field title="Total / Composite score" value={draft.score} onChange={(v)=>change("score",v)} type="number" min={draft.test === "ACT" ? 1 : 400} max={draft.test === "ACT" ? 36 : 1600} step={draft.test === "ACT" ? 1 : 10} placeholder={draft.test === "ACT" ? "34" : "1530"}/></> : null}
        {section === "Activities" ? <><Field title="Activity name" value={draft.title} onChange={(v)=>change("title",v)}/><Field title="Role" value={draft.role} onChange={(v)=>change("role",v)}/><Field title="Grades / Years" value={draft.year} onChange={(v)=>change("year",v)}/><Field title="Hours per week" type="number" min={0} max={168} step={0.01} value={draft.hours} onChange={(v)=>change("hours",v)}/><Field title="What you did" maxLength={2000} value={draft.what} onChange={(v)=>change("what",v)}/><Field title="Impact" maxLength={2000} value={draft.impact} onChange={(v)=>change("impact",v)}/></> : null}
        {section === "Essays" ? !isSenior(profile.grade) ? <p className="sq-notebook-empty">Essays unlock in senior year.</p> : <><Field title="Essay title" maxLength={160} value={draft.title} onChange={(v)=>change("title",v)}/><label className="sq-notebook-control sq-notebook-wide"><span>Writing draft</span><textarea value={draft.body} onChange={(e)=>change("body",e.target.value)} rows={5} maxLength={20000}/></label></> : null}
        {section === "Rec Letters" ? <><Field title="Recommender" maxLength={100} value={draft.name} onChange={(v)=>change("name",v)}/><Field title="What you did for them" maxLength={2000} value={draft.did} onChange={(v)=>change("did",v)}/><Field title="Relationship" maxLength={200} value={draft.relationship} onChange={(v)=>change("relationship",v)}/><Field title="Request status" value={draft.status} onChange={(v)=>change("status",v)} choices={["Requested","Received","Complete"]}/></> : null}
      </fieldset>{error && <p className="sq-notebook-error" role="alert">{error}</p>}{notice && !error && <p className="sq-notebook-notice" role="status">{notice}</p>}<div className="sq-notebook-actions"><p>Only saved changes appear in your profile.</p><button type="button" onClick={cancel} disabled={saving}>Cancel</button><button type="button" onClick={save} disabled={saving || (section === "Essays" && !isSenior(profile.grade))}><Check size={19}/>{saving ? "Saving…" : isAP ? "Save AP class" : selected==="gpa" ? "Save GPA" : "Save changes"}</button></div>
      {section === "Academics" && selected !== "gpa" && <section className="sq-metrics-coursework" aria-label="Coursework"><div className="sq-metrics-saved-head"><div><h3>Coursework ({courses.length})</h3><p>Your saved courses and grades.</p></div><button type="button" disabled={saving} onClick={() => select("Academics", "course",isAP)}><Plus size={18}/>Add course</button></div>{courses.length ? <div className="sq-metrics-course-table"><div className="sq-metrics-course-labels"><span>Course</span><span>{isAP?"Year":"Rigor"}</span><span>Grade</span><span/></div>{courses.map(course => <button type="button" disabled={saving} key={course.id} onClick={() => select("Academics", course.id)} aria-label={`Edit ${course.name}`} className="sq-metrics-course-row"><span><BookOpen size={20}/>{course.name}</span><span>{isAP?course.schoolYear:course.rigor}</span><span>{course.grade || "In progress"}</span><PenLine size={17}/></button>)}</div> : <p className="sq-notebook-empty">Add your first course to build your academic profile.</p>}</section>}</section>}
    </div>
  </main>;
}

function Field({title,value,onChange,choices,type="text",placeholder,min,max,step,maxLength=120}: {title:string;value:string;onChange:(value:string)=>void;choices?:string[];type?:string;placeholder?:string;min?:number;max?:number;step?:number;maxLength?:number}) {
  const errorId = useId();
  const issue = type === "number" && value?.trim() && min !== undefined && max !== undefined ? numberError(value,title,min,max,{integer:step === 1 || step === 10,multiple:step === 10 ? 10 : undefined,decimals:step === 0.01 ? 2 : undefined}) : "";
  return <label className="sq-notebook-control"><span>{title}</span>{choices ? <select value={value ?? choices[0]} onChange={(e)=>onChange(e.target.value)}>{choices.map((choice)=><option key={choice} value={choice}>{choice || (title==="Grade"?"In progress":"Select")}</option>)}</select> : <input type={type} value={value || ""} min={min} max={max} step={step} maxLength={maxLength} inputMode={type === "number" ? step === 0.01 ? "decimal" : "numeric" : undefined} aria-invalid={!!issue} aria-describedby={issue ? errorId : undefined} onChange={(e)=>onChange(e.target.value)} placeholder={placeholder}/>} {issue && <small id={errorId} className="sq-notebook-error">{issue}</small>}</label>;
}
