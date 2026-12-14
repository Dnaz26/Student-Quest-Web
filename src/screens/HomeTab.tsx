import { PortraitStudio, preparePhoto } from "@/components/PortraitStudio";
import { numberError, personNameError } from "@/lib/metricsValidation";
import { celebrateSavedScore } from "@/lib/scoreCelebration";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ClipboardCheck, GraduationCap, Lock, Mail, Minus, PenLine, Plus, RotateCcw, RotateCw, Settings, Trash2, TrendingUp, Users, X } from "lucide-react";
import { ActionButton, Questy } from "@/components/ui";
import { PlayerCard } from "@/components/PlayerCard";
import { FramedPhoto } from "@/components/FramedPhoto";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { saveHomeProfile } from "@/lib/account";
import { HIGH_SCHOOLS, MAJORS } from "@/onboarding/data";
import { useOnboarding } from "@/onboarding/store";
import type { ClassSlot, ExamScore, ImprovementSeries, Letter, Profile } from "@/onboarding/types";
import { tierFor } from "@/lib/rank";
import { activityScores, displayedScores, gradeName, isSenior, recomputeScores, withScoringEvidence } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { boundPhotoFrame, DEFAULT_PHOTO_FRAME, readPhotoFrame } from "@/lib/photoFrame";
import type { PhotoFrame } from "@/onboarding/types";
import "./home.css";

type Tab = "home" | "dream" | "questy" | "discover" | "update";
type Sheet =
  | "home"
  | "settings"
  | "edit"
  | "major"
  | "school"
  | "academics"
  | "testing"
  | "activities"
  | "essay"
  | "letters";
type Metric = "academics" | "testing" | "activities" | "essay" | "letters" | "improvement";

const ESSAY_PARTS = ["Authenticity", "Self-reflection", "Narrative strength", "Writing quality", "Specificity", "Personal growth"];
const CHART_KEYS = [
  ["ovr", "OVR"],
  ["academics", "Academics"],
  ["extracurriculars", "Extracurriculars"],
  ["essay", "Essay"],
  ["testing", "Testing"],
  ["recommendations", "Recommendations"],
] as const;

export function HomeTab({ setTab, onSheet, onOpenRanks }: { setTab: (tab: Tab) => void; onSheet: (open: boolean) => void; onOpenRanks: () => void }) {
  const { profile, update } = useOnboarding();
  const [sheet, setSheet] = useState<Sheet>("home");
  const [metric, setMetric] = useState<Metric | null>(null);
  const scores = displayedScores(profile);
  const tier = tierFor(scores.overall);
  const rankFinish = playerCardFinishFor(scores.overall);
  const senior = isSenior(profile.grade);
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.name;
  const rankLabel = tier.name === "Masters" ? "Diamond" : tier.name;

  useEffect(() => {
    onSheet(sheet !== "home");
  }, [onSheet, sheet]);

  function commit(patch: Partial<Profile>) {
    const next = withScoringEvidence(profile, patch);
    const savedScores = recomputeScores(next);
    const rankTier = tierFor(savedScores.overall).name;
    const improvementSeries = pushSeries(next.improvementSeries, savedScores);
    const full = { ...patch, improvementEvidence: next.improvementEvidence, savedScores, rankTier, improvementSeries };
    update(full);
    void saveHomeProfile({ ...next, ...full }).then(() => celebrateSavedScore(scores.overall, savedScores.overall)).catch(() => { /* Local profile remains saved; do not celebrate a failed cloud save. */ });
  }

  if (sheet === "settings") {
    return (
      <SettingsScreen
        onOpenRanks={onOpenRanks}
        onBack={() => setSheet("home")}
        onCounseling={() => {
          onSheet(false);
          setSheet("home");
          setTab("questy");
        }}
      />
    );
  }

  if (sheet !== "home") {
    return (
      <Subscreen title={titleFor(sheet)} onBack={() => setSheet("home")}>
        {sheet === "edit" ? <EditProfile profile={profile} onSave={async (patch) => { await saveHomeProfile({...profile,...patch}); update(patch); setSheet("home"); }} /> : null}
        {sheet === "major" ? <MajorSearch current={profile.major} onSave={(major) => { commit({ major }); setSheet("home"); }} /> : null}
        {sheet === "school" ? (
          <SchoolScreen
            grade={gradeName(profile.grade)}
            school={profile.school}
            onGrade={(grade) => commit({ grade })}
            onSchool={(school) => commit({ school })}
          />
        ) : null}
        {sheet === "academics" ? <AcademicsEditor profile={profile} onSave={(patch) => { commit(patch); setSheet("home"); }} /> : null}
        {sheet === "testing" ? <TestingEditor profile={profile} onSave={(patch) => { commit(patch); setSheet("home"); }} /> : null}
        {sheet === "activities" ? <ActivitiesEditor profile={profile} onSave={(patch) => { commit(patch); setSheet("home"); }} /> : null}
        {sheet === "essay" ? <EssayEditor profile={profile} onSave={(essayRatings) => { commit({ essayRatings }); setSheet("home"); }} /> : null}
        {sheet === "letters" ? <LettersEditor profile={profile} onSave={(letters) => { commit({ letters }); setSheet("home"); }} /> : null}
      </Subscreen>
    );
  }

  const metrics: Metric[] = ["academics", "testing", "activities", "letters", "improvement", "essay"];

  return (
    <div className="sq-home" style={{ "--rank-banner-base": rankFinish.base, "--rank-banner-dark": rankFinish.dark, "--rank-banner-light": rankFinish.light } as CSSProperties}>
      <header className="sq-home__header">
        <h1>Welcome to StudentQuest.</h1>
        <button type="button" aria-label="Settings" onClick={() => setSheet("settings")} className="sq-home__settings">
          <Settings size={25} strokeWidth={2.1} />
        </button>
      </header>

      <div className="sq-home__grid">
        <PlayerCard
          name={fullName}
          username={profile.username}
          photo={profile.photo}
          photoFrame={profile.photoFrame}
          year={gradeName(profile.grade)}
          ovr={scores.overall}
          onPhoto={() => setSheet("edit")}
          onProfile={() => setSheet("edit")}
          onRank={onOpenRanks}
          onYear={() => setSheet("school")}
        />

        <div className="sq-home__right">
          <section className="sq-metrics" aria-labelledby="sq-metrics-title">
            <h2 id="sq-metrics-title" className="sq-metrics__banner">My Metrics</h2>
            <div className="sq-metrics__rows">
              {metrics.map((id) => {
                const locked = id === "essay" && !senior;
                const value = metricValue(id, scores);
                const Icon = metricIcon(id);
                return (
                  <button key={id} type="button" disabled={locked} onClick={() => setMetric(id)} className="sq-metrics__row">
                    <span className="sq-metrics__icon"><Icon size={24} strokeWidth={1.9} /></span>
                    <span className="sq-metrics__label">{metricLabel(id)}</span>
                    {locked ? <span className="sq-metrics__locked">Unlocks in senior year.</span> : (
                      <span className="sq-metrics__bar" aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(100, Number(value) || 0))}%` }} /></span>
                    )}
                    <span className="sq-metrics__value">{locked ? <Lock size={20} aria-label="Locked" /> : value}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="sq-summary" aria-label="Profile summary">
            <button type="button" onClick={() => setSheet("major")}><span>Major</span><strong>{profile.major || "—"}</strong></button>
            <button type="button" onClick={onOpenRanks}><span>Rank</span><strong>{rankLabel}</strong></button>
            <button type="button" onClick={() => setSheet("school")}><span>Year</span><strong>{gradeName(profile.grade) || "—"}</strong></button>
            <button type="button" onClick={onOpenRanks}><span>OVR</span><strong>{scores.overall}</strong></button>
          </section>
        </div>
      </div>

      {metric ? (
        <MetricCard
          metric={metric}
          profile={profile}
          scores={scores}
          onClose={() => setMetric(null)}
          onUpdate={() => {
            if (metric === "improvement") {
              setMetric(null);
              setTab("update");
              return;
            }
            setSheet(metric);
            setMetric(null);
          }}
        />
      ) : null}
    </div>
  );
}

function scoreColor(_value: number) {
  return "text-[#f3f0ea]";
}

function metricLabel(metric: Metric) {
  if (metric === "letters") return "Rec Letters";
  return metric[0].toUpperCase() + metric.slice(1);
}

function metricIcon(metric: Metric) {
  if (metric === "academics") return GraduationCap;
  if (metric === "testing") return ClipboardCheck;
  if (metric === "activities") return Users;
  if (metric === "letters") return Mail;
  if (metric === "improvement") return TrendingUp;
  return PenLine;
}

function metricValue(metric: Metric, scores: ReturnType<typeof displayedScores>) {
  if (metric === "academics") return scores.academics;
  if (metric === "testing") return scores.testing;
  if (metric === "activities") return scores.activities;
  if (metric === "essay") return scores.essay;
  if (metric === "letters") return scores.recommendations;
  return scores.improvement;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "•";
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function pushSeries(series: ImprovementSeries, scores: ReturnType<typeof displayedScores>): ImprovementSeries {
  const add = (values: number[], next: number) => [...values, next].slice(-8);
  return {
    ovr: add(series.ovr, scores.overall),
    academics: add(series.academics, scores.academics),
    extracurriculars: add(series.extracurriculars, scores.activities),
    essay: add(series.essay, scores.essay),
    testing: add(series.testing, scores.testing),
    recommendations: add(series.recommendations, scores.recommendations),
  };
}

function titleFor(sheet: Sheet) {
  if (sheet === "edit") return "Edit Profile";
  if (sheet === "major") return "Major";
  if (sheet === "school") return "Complete Profile";
  if (sheet === "academics") return "Academics";
  if (sheet === "testing") return "Testing";
  if (sheet === "activities") return "Activities";
  if (sheet === "essay") return "Essays";
  if (sheet === "letters") return "Rec Letters";
  if (sheet === "settings") return "Settings";
  return "Home";
}

function Subscreen({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={onBack} className="grid h-11 w-11 place-items-center">
          <ArrowLeft size={26} />
        </button>
        <h1 className="text-[28px] font-black">{title}</h1>
      </div>
      {children}
    </div>
  );
}

function EditProfile({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => Promise<void> }) {
  const finish = playerCardFinishFor(displayedScores(profile).overall);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [firstName, setFirstName] = useState(profile.firstName || profile.name.split(" ")[0] || "");
  const [lastName, setLastName] = useState(profile.lastName || profile.name.split(" ").slice(1).join(" "));
  const [username, setUsername] = useState(profile.username);
  const [photo, setPhoto] = useState(profile.photo);
  const [frame, setFrame] = useState<PhotoFrame>(() => readPhotoFrame(profile.photoFrame));
  const [draftFrame, setDraftFrame] = useState<PhotoFrame>(frame);
  const [aspect, setAspect] = useState(1);
  const [adjusting, setAdjusting] = useState(false);
  const previous = useRef<{photo:string;frame:PhotoFrame}|null>(null);
  function cancelCrop() {
    if (previous.current) {
      setPhoto(previous.current.photo);
      setFrame(previous.current.frame);
      previous.current=null;
    }
    setAdjusting(false);
  }
  const photoInput = useRef<HTMLInputElement>(null);
  const drag = useRef<{ pointerId: number; x: number; y: number; frame: PhotoFrame } | null>(null);

  useEffect(() => {
    if (!adjusting) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancelCrop();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [adjusting]);

  async function save(chosenFrame: PhotoFrame) {
    if (busy) return;
    setBusy(true);
    setError("");
    const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
    try {
      await onSave({ firstName: firstName.trim(), lastName: lastName.trim(), name, username: username.trim(), photo, photoFrame: chosenFrame });
    } catch {
      setError("Couldn’t save your profile. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  function usePortrait(value:string) {
    previous.current={photo,frame};
    setPhoto(value);
    setFrame({...DEFAULT_PHOTO_FRAME});
    setDraftFrame({...DEFAULT_PHOTO_FRAME});
    setAspect(1);
    setAdjusting(true);
    setError("");
  }

  async function choosePhoto(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    try { usePortrait(await preparePhoto(file)); }
    catch { setError("Choose a readable JPG, PNG or WebP up to 15 MB."); }
    finally { setBusy(false); }
  }

  function changeZoom(zoom: number) {
    setDraftFrame((current) => boundPhotoFrame({ ...current, zoom }, aspect));
  }

  return (
    <form
      className="flex flex-col gap-4 sq-profile-form"
      style={{"--photo-light":finish.light,"--photo-dark":finish.dark,"--photo-base":finish.base,"--photo-ink":finish.ink} as CSSProperties}
      onSubmit={(event) => {
        event.preventDefault();
        save(frame);
      }}
    >
      <div className="sq-edit-profile__photo-wrap">
        <label className="sq-edit-profile__photo" aria-label="Choose profile photo">
          {photo ? <FramedPhoto src={photo} alt="Profile photo preview" frame={frame} onAspect={setAspect} /> : initials([firstName, lastName].join(" "))}
          <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp" disabled={busy}
          className="hidden"
          onChange={(event) => {
            choosePhoto(event.target.files?.[0]);
            event.target.value = "";
          }}
          />
        </label>
        {photo ? <button type="button" className="sq-edit-profile__remove" aria-label="Remove profile photo" onClick={() => {
          setPhoto("");
          setFrame({ ...DEFAULT_PHOTO_FRAME });
          setDraftFrame({ ...DEFAULT_PHOTO_FRAME });
          setAdjusting(false);
        }}><Trash2 size={18} aria-hidden="true" /></button> : null}
      </div>
      <button type="button" className="sq-edit-profile__adjust" onClick={() => {
        if (!photo) { photoInput.current?.click(); return; }
        setDraftFrame(frame);
        setAdjusting(true);
      }} disabled={busy}>{photo?"Adjust photo":"Upload portrait"}</button>
      <p className="text-center text-sm text-blue-200">Use a clear, front-facing headshot with your shoulders visible.</p>
      {photo && <button type="button" disabled={busy} className="sq-edit-profile__adjust" onClick={()=>photoInput.current?.click()}>Replace photo</button>}
      {photo && !adjusting && <PortraitStudio key={photo} photo={photo} apply={usePortrait}/>}
      {error && <p role="alert">{error}</p>}
      <Field label="First name" value={firstName} onChange={setFirstName} />
      <Field label="Last name" value={lastName} onChange={setLastName} />
      <Field label="Username" value={username} onChange={setUsername} />
      <ActionButton enabled={!busy} type="submit">{busy?"Working…":"Save Changes"}</ActionButton>
      {adjusting && photo ? (
        <div className="sq-photo-crop__backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) cancelCrop(); }}>
          <div className="sq-photo-crop" role="dialog" aria-modal="true" aria-labelledby="sq-photo-crop-title">
            <button type="button" className="sq-photo-crop__close" aria-label="Close photo adjustment" onClick={cancelCrop}><X size={25} /></button>
            <h2 id="sq-photo-crop-title">Adjust photo</h2>
            <div
              className="sq-photo-crop__frame"
              aria-label="Drag photo to reposition"
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, frame: draftFrame };
              }}
              onPointerMove={(event) => {
                const start = drag.current;
                if (!start || start.pointerId !== event.pointerId) return;
                const size = event.currentTarget.clientWidth;
                setDraftFrame(boundPhotoFrame({
                  ...start.frame,
                  x: start.frame.x + (event.clientX - start.x) / size,
                  y: start.frame.y + (event.clientY - start.y) / size,
                }, aspect));
              }}
              onPointerUp={(event) => {
                if (drag.current?.pointerId === event.pointerId) drag.current = null;
                if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
              }}
              onPointerCancel={() => { drag.current = null; }}
            >
              <FramedPhoto src={photo} alt="Adjusted profile photo preview" frame={draftFrame} onAspect={(next) => {
                setAspect(next);
                setDraftFrame((current) => boundPhotoFrame(current, next));
              }} />
            </div>
            <p className="sq-photo-crop__hint">Drag photo to reposition</p>
            <div className="sq-photo-crop__zoom">
              <label htmlFor="sq-photo-zoom">Zoom</label>
              <button type="button" aria-label="Zoom out" onClick={() => changeZoom(draftFrame.zoom - 0.1)}><Minus size={18} /></button>
              <input id="sq-photo-zoom" type="range" min="1" max="3" step="0.01" value={draftFrame.zoom} onChange={(event) => changeZoom(Number(event.target.value))} />
              <button type="button" aria-label="Zoom in" onClick={() => changeZoom(draftFrame.zoom + 0.1)}><Plus size={18} /></button>
            </div>
            <div className="sq-photo-crop__rotate">
              <span>Rotate</span>
              <button type="button" aria-label="Rotate left" onClick={() => setDraftFrame((current) => boundPhotoFrame({ ...current, rotation: ((current.rotation || 0) + 270) % 360, x: 0, y: 0 }, aspect))}><RotateCcw size={20} /> Left</button>
              <button type="button" aria-label="Rotate right" onClick={() => setDraftFrame((current) => boundPhotoFrame({ ...current, rotation: ((current.rotation || 0) + 90) % 360, x: 0, y: 0 }, aspect))}><RotateCw size={20} /> Right</button>
            </div>
            <div className="sq-photo-crop__actions">
              <button type="button" onClick={cancelCrop}>Cancel</button>
              <ActionButton onClick={() => {previous.current=null;setFrame(draftFrame);setAdjusting(false);}}>Apply crop</ActionButton>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}

function Field({ label, value, onChange, min, max, step }: { label: string; value: string; onChange: (value: string) => void; min?: number; max?: number; step?: number }) {
  return (
    <label className="field">
      <input type={min !== undefined ? "number" : "text"} min={min} max={max} step={step} maxLength={2000} aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function MajorSearch({ current, onSave }: { current: string | null; onSave: (major: string) => void }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = MAJORS.filter((major) => major.toLowerCase().includes(needle));
  return (
    <div className="flex flex-col gap-3">
      <Field label="Find Majors" value={query} onChange={setQuery} />
      {matches.map((major) => (
        <button key={major} type="button" onClick={() => onSave(major)} className={cn("option-row", current === major && "option-row-on")}>
          <span>{major}</span>
          {current === major ? <span>✓</span> : null}
        </button>
      ))}
    </div>
  );
}

function SchoolScreen({
  grade,
  school,
  onGrade,
  onSchool,
}: {
  grade: string;
  school: string;
  onGrade: (grade: string) => void;
  onSchool: (school: string) => void;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = needle ? HIGH_SCHOOLS.filter((name) => name.toLowerCase().includes(needle)) : [];
  const exact = HIGH_SCHOOLS.some((name) => name.toLowerCase() === needle);
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-[#8ea0ff]">GRADE LEVEL</h2>
        <div className="flex flex-col gap-3">
          {["Freshman", "Sophomore", "Junior", "Senior"].map((item) => (
            <button key={item} type="button" onClick={() => onGrade(item)} className={cn("option-row", grade === item && "option-row-on")}>
              <span>{item}</span>
              {grade === item ? <span>✓</span> : null}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-[13px] font-extrabold tracking-[0.14em] text-[#8ea0ff]">HIGH SCHOOL</h2>
        <Field label="Type your high school, anywhere" value={query} onChange={setQuery} />
        <div className="mt-3 flex flex-col gap-3">
          {matches.map((name) => (
            <button key={name} type="button" onClick={() => onSchool(name)} className={cn("option-row", school === name && "option-row-on")}>
              <span>{name}</span>
              {school === name ? <span>✓</span> : null}
            </button>
          ))}
          {query.trim().length >= 2 && !exact ? (
            <button type="button" onClick={() => onSchool(query.trim())} className="option-row">
              <span>Use {query.trim()}</span>
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function AcademicsEditor({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => void }) {
  const [classes, setClasses] = useState<ClassSlot[]>(profile.classes.filter((item) => item.name.trim()).concat([{ name: "", grade: "", standing: "" }]));
  const [error, setError] = useState("");
  const [unweighted, setUnweighted] = useState(profile.gpaUnweighted);
  const [weighted, setWeighted] = useState(profile.gpaWeighted);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const issue = numberError(unweighted,"Unweighted GPA",0,4,{optional:true,decimals:2}) || numberError(weighted,"Weighted GPA",0,profile.gpaWeightedScale ?? 5,{optional:true,decimals:2}) || classes.map(row => row.grade.trim() ? numberError(row.grade,"Class grade",0,100,{decimals:2}) : "").find(Boolean);
        if(issue) { setError(issue); return; }
        onSave({
          gpaUnweightedScale: 4,
          classes: classes.filter((item) => item.name.trim()),
          gpaUnweighted: unweighted.trim(),
          gpaWeighted: weighted.trim(),
          gpaPrevious: profile.gpaUnweighted,
        });
      }}
    >
      <Field label="Unweighted GPA" min={0} max={4} step={0.01} value={unweighted} onChange={setUnweighted} />
      <Field label="Weighted GPA" min={0} max={profile.gpaWeightedScale ?? 5} step={0.01} value={weighted} onChange={setWeighted} />
      {classes.map((item, index) => (
        <div key={index} className="grid grid-cols-[1fr_90px] gap-2">
          <Field label="Class" value={item.name} onChange={(name) => setClasses(replace(classes, index, { ...item, name }))} />
          <Field label="Grade %" min={0} max={100} step={0.01} value={item.grade} onChange={(grade) => setClasses(replace(classes, index, { ...item, grade }))} />
        </div>
      ))}
      <button type="button" onClick={() => setClasses([...classes, { name: "", grade: "", standing: "" }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add class
      </button>
      {error && <p role="alert" className="text-red-300">{error}</p>}<ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function TestingEditor({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => void }) {
  const [error, setError] = useState("");
  const [sat, setSat] = useState(profile.sat);
  const [act, setAct] = useState(profile.act);
  const [testOptional, setTestOptional] = useState(profile.testOptional ?? false);
  const [apTests, setAp] = useState<ExamScore[]>(profile.apTests.length ? profile.apTests : [{ name: "", score: "" }]);
  const [ibTests, setIb] = useState<ExamScore[]>(profile.ibTests.length ? profile.ibTests : [{ name: "", score: "" }]);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const issue = numberError(sat,"SAT",400,1600,{optional:true,integer:true,multiple:10}) || numberError(act,"ACT",1,36,{optional:true,integer:true}) || [...apTests.map(row => ({...row,max:5,label:"AP"})),...ibTests.map(row => ({...row,max:7,label:"IB"}))].map(row => !row.name.trim() && !row.score.trim() ? "" : !row.name.trim() ? "Enter the exam name." : numberError(row.score,row.label,1,row.max,{integer:true})).find(Boolean);
        if(issue) { setError(issue); return; }
        onSave({
          testOptional,
          sat: sat.trim(),
          act: act.trim(),
          apTests: apTests.filter((exam) => exam.name.trim()),
          ibTests: ibTests.filter((exam) => exam.name.trim()),
        });
      }}
    >
      <label className="flex items-center gap-2"><input type="checkbox" checked={testOptional} onChange={(event) => setTestOptional(event.target.checked)} />Use test-optional OVR weights</label>
      <p className="text-sm">SAT/ACT contributes 85% of Testing; AP/IB contributes 15%.</p>
      <Field label="SAT" min={400} max={1600} step={10} value={sat} onChange={setSat} />
      <Field label="ACT" min={1} max={36} step={1} value={act} onChange={setAct} />
      <p className="text-[13px] font-extrabold tracking-[0.12em] text-[#8ea0ff]">AP</p>
      {apTests.map((exam, index) => (
        <ExamFields key={`ap-${index}`} exam={exam} onChange={(next) => setAp(replace(apTests, index, next))} />
      ))}
      <button type="button" onClick={() => setAp([...apTests, { name: "", score: "" }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add AP
      </button>
      <p className="text-[13px] font-extrabold tracking-[0.12em] text-[#8ea0ff]">IB</p>
      {ibTests.map((exam, index) => (
        <ExamFields key={`ib-${index}`} exam={exam} onChange={(next) => setIb(replace(ibTests, index, next))} />
      ))}
      <button type="button" onClick={() => setIb([...ibTests, { name: "", score: "" }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add IB
      </button>
      {error && <p role="alert" className="text-red-300">{error}</p>}<ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function ExamFields({ exam, onChange }: { exam: ExamScore; onChange: (exam: ExamScore) => void }) {
  return (
    <div className="grid grid-cols-[1fr_80px] gap-2">
      <Field label="Exam" value={exam.name} onChange={(name) => onChange({ ...exam, name })} />
      <Field label="Score" value={exam.score} onChange={(score) => onChange({ ...exam, score })} />
    </div>
  );
}

function ActivitiesEditor({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => void }) {
  const [error, setError] = useState("");
  const [cards, setCards] = useState(profile.activityCards.filter((card) => card.name.trim()).concat([{ name: "", role: "", impact: "", duration: "", unit: "years" as const }]));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const issue = cards.filter(card => card.name.trim()).map(card => numberError(card.duration,"Duration",0,card.unit === "years" ? 20 : 240,{optional:true,decimals:2})).find(Boolean);
        if(issue) { setError(issue); return; }
        onSave({ activityCards: cards.filter((card) => card.name.trim()) });
      }}
    >
      {cards.map((card, index) => (
        <div key={index} className="flex flex-col gap-2 rounded-[22px] border border-[#243056] bg-[rgb(14,22,52)] p-4">
          <Field label="Activity" value={card.name} onChange={(name) => setCards(replace(cards, index, { ...card, name }))} />
          <Field label="Role" value={card.role} onChange={(role) => setCards(replace(cards, index, { ...card, role }))} />
          <Field label="Impact" value={card.impact} onChange={(impact) => setCards(replace(cards, index, { ...card, impact }))} />
          <Field label="Duration" value={card.duration} onChange={(duration) => setCards(replace(cards, index, { ...card, duration }))} />
        </div>
      ))}
      <button
        type="button"
        onClick={() => setCards([...cards, { name: "", role: "", impact: "", duration: "", unit: "years" }])}
        className="text-left text-[15px] font-extrabold text-[#8ea0ff]"
      >
        Add activity
      </button>
      {error && <p role="alert" className="text-red-300">{error}</p>}<ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function EssayEditor({ profile, onSave }: { profile: Profile; onSave: (ratings: number[]) => void }) {
  const [ratings, setRatings] = useState<number[]>(profile.essayRatings?.length === 6 ? profile.essayRatings : [0, 0, 0, 0, 0, 0]);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(ratings);
      }}
    >
      {ESSAY_PARTS.map((part, index) => (
        <label key={part} className="block">
          <span className="text-[14px] font-extrabold">{part}</span>
          <input
            type="range"
            min={0}
            max={5}
            step={1}
            value={ratings[index]}
            onChange={(event) => setRatings(replace(ratings, index, Number(event.target.value)))}
            className="mt-2 w-full"
          />
          <span className="text-[13px] font-bold text-[#b7bdd2]">{ratings[index]} / 5</span>
        </label>
      ))}
      <ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function LettersEditor({ profile, onSave }: { profile: Profile; onSave: (letters: Letter[]) => void }) {
  const [error, setError] = useState("");
  const [letters, setLetters] = useState<Letter[]>(profile.letters.filter((letter) => letter.name.trim()).concat([{ name: "", how: "", impact: "", score: 0 }]));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const issue = letters.filter(letter => letter.name.trim() || letter.score).map(letter => personNameError(letter.name,"Recommender name") || numberError(String(letter.score),"Recommender score",0,100,{integer:true})).find(Boolean);
        if(issue) { setError(issue); return; }
        onSave(letters.filter((letter) => letter.name.trim()));
      }}
    >
      {letters.map((letter, index) => (
        <div key={index} className="grid grid-cols-[1fr_90px] gap-2">
          <Field label="Recommender" value={letter.name} onChange={(name) => setLetters(replace(letters, index, { ...letter, name }))} />
          <Field
            label="Score" min={0} max={100} step={1}
            value={letter.score ? String(letter.score) : ""}
            onChange={(value) => setLetters(replace(letters, index, { ...letter, score: Number(value) || 0 }))}
          />
        </div>
      ))}
      <button type="button" onClick={() => setLetters([...letters, { name: "", how: "", impact: "", score: 0 }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add recommender
      </button>
      {error && <p role="alert" className="text-red-300">{error}</p>}<ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function MetricCard({
  metric,
  profile,
  scores,
  onClose,
  onUpdate,
}: {
  metric: Metric;
  profile: Profile;
  scores: ReturnType<typeof displayedScores>;
  onClose: () => void;
  onUpdate: () => void;
}) {
  const [chart, setChart] = useState<(typeof CHART_KEYS)[number][0]>("ovr");
  const gpaDelta = gpaChange(profile.gpaPrevious, profile.gpaUnweighted);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-[#070a16]/70 px-4 backdrop-blur-md" onClick={onClose}>
      <section
        className="flex max-h-[620px] w-full max-w-[420px] flex-col overflow-hidden rounded-[28px] border border-[#243056] bg-[rgb(14,22,52)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-[24px] font-black">{metricLabel(metric)}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-10 w-10 place-items-center">
            <X />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {metric === "academics" ? <AcademicsBody profile={profile} delta={gpaDelta} /> : null}
          {metric === "testing" ? <TestingBody profile={profile} /> : null}
          {metric === "activities" ? <ActivitiesBody profile={profile} /> : null}
          {metric === "essay" ? <EssayBody profile={profile} /> : null}
          {metric === "letters" ? <LettersBody profile={profile} /> : null}
          {metric === "improvement" ? <ImprovementBody profile={profile} scores={scores} chart={chart} onChart={setChart} /> : null}
        </div>
        <div className="px-5 pb-5">
          <ActionButton onClick={onUpdate}>Update Metrics</ActionButton>
        </div>
      </section>
    </div>
  );
}

function gpaChange(previous: string, current: string): number | null {
  const before = Number(previous);
  const after = Number(current);
  if (!previous.trim() || !Number.isFinite(before) || !Number.isFinite(after) || before === after) return null;
  return after - before;
}

function AcademicsBody({ profile, delta }: { profile: Profile; delta: number | null }) {
  const classes = profile.classes.filter((item) => item.name.trim());
  return (
    <div className="flex flex-col gap-3 text-[16px] font-bold">
      <p>Unweighted GPA <span className="float-right">{profile.gpaUnweighted || "—"}</span></p>
      <p>
        Weighted GPA <span className="float-right">{profile.gpaWeighted || "—"}</span>
        {delta != null ? <span className="ml-2">{delta > 0 ? "↑" : "↓"}</span> : null}
      </p>
      <p className="mt-2 text-[12px] font-extrabold tracking-[0.12em] text-[#8ea0ff]">CLASS GRADES</p>
      {classes.length ? (
        classes.map((item) => (
          <p key={`${item.name}-${item.grade}`}>
            {item.name}
            <span className="float-right">{item.grade ? (item.grade.includes("%") ? item.grade : `${item.grade}%`) : "—"}</span>
          </p>
        ))
      ) : (
        <p className="font-semibold text-[#b7bdd2]">Log grades in Update Hub to see every class here.</p>
      )}
    </div>
  );
}

function TestingBody({ profile }: { profile: Profile }) {
  const rows = [
    profile.sat.trim() ? `SAT ${profile.sat}` : "",
    profile.act.trim() ? `ACT ${profile.act}` : "",
    ...profile.apTests.filter((exam) => exam.name.trim()).map((exam) => `AP ${exam.name} ${exam.score}`),
    ...profile.ibTests.filter((exam) => exam.name.trim()).map((exam) => `IB ${exam.name} ${exam.score}`),
  ].filter(Boolean);
  if (!rows.length) return <p className="font-semibold text-[#b7bdd2]">Add an SAT, ACT, AP, or IB score on Update to see it here.</p>;
  return (
    <div className="flex flex-col gap-2 text-[16px] font-bold">
      {rows.map((row) => (
        <p key={row}>{row}</p>
      ))}
    </div>
  );
}

function ActivitiesBody({ profile }: { profile: Profile }) {
  const rows = activityScores(profile);
  if (!rows.length) return <p className="font-semibold text-[#b7bdd2]">Add activities on Update to see each one with its score.</p>;
  return (
    <div className="flex flex-col gap-2 text-[16px] font-bold">
      {rows.map((row) => (
        <p key={row.name}>
          {row.name}
          <span className="float-right">{row.score}/10</span>
        </p>
      ))}
    </div>
  );
}

function EssayBody({ profile }: { profile: Profile }) {
  const ratings = profile.essayRatings;
  if (!ratings || ratings.length < 6) {
    return <p className="font-semibold text-[#b7bdd2]">Essay scoring uses those six parts once a draft is saved.</p>;
  }
  return (
    <div className="flex flex-col gap-2 text-[16px] font-bold">
      {ESSAY_PARTS.map((part, index) => (
        <p key={part}>
          {part}
          <span className="float-right">{ratings[index]}/5</span>
        </p>
      ))}
    </div>
  );
}

function LettersBody({ profile }: { profile: Profile }) {
  const letters = profile.letters.filter((letter) => letter.name.trim());
  if (!letters.length) return <p className="font-semibold text-[#b7bdd2]">Add a recommender on Update to see their score.</p>;
  return (
    <div className="flex flex-col gap-2 text-[16px] font-bold">
      {letters.map((letter) => (
        <p key={letter.name}>
          {letter.name}
          <span className="float-right">{letter.score ?? 0}</span>
        </p>
      ))}
    </div>
  );
}

function ImprovementBody({
  profile,
  scores,
  chart,
  onChart,
}: {
  profile: Profile;
  scores: ReturnType<typeof displayedScores>;
  chart: (typeof CHART_KEYS)[number][0];
  onChart: (chart: (typeof CHART_KEYS)[number][0]) => void;
}) {
  const stored = profile.improvementSeries[chart];
  const fallback = chart === "ovr" ? scores.overall : chart === "academics" ? scores.academics : chart === "extracurriculars" ? scores.activities : chart === "essay" ? scores.essay : chart === "testing" ? scores.testing : scores.recommendations;
  const values = stored.length ? stored : [fallback];
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {CHART_KEYS.map(([key, label]) => (
          <button key={key} type="button" onClick={() => onChart(key)} className={cn("rounded-full px-3 py-1 text-[12px] font-extrabold", chart === key ? "bg-[#2745c7]" : "bg-[#121833]")}>
            {label}
          </button>
        ))}
      </div>
      <Sparkline values={values} />
      <p className="mt-2 text-center text-[12px] font-bold text-[#9aa3c2]">0 to 100</p>
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const width = 320;
  const height = 160;
  const points = values.map((value, index) => {
    const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
    const y = height - (Math.min(100, Math.max(0, value)) / 100) * (height - 8) - 4;
    return [x, y] as const;
  });
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full">
      <line x1="0" y1={height - 4} x2={width} y2={height - 4} stroke="#2a3358" />
      <polyline fill="none" stroke="#8ea0ff" strokeWidth="4" points={points.map((point) => point.join(",")).join(" ")} />
      {points.map((point, index) => (
        <circle key={index} cx={point[0]} cy={point[1]} r="4" fill="#ffffff" />
      ))}
    </svg>
  );
}

function replace<T>(items: T[], index: number, value: T): T[] {
  return items.map((item, itemIndex) => (itemIndex === index ? value : item));
}
