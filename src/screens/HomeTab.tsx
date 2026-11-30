import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ChevronRight, Lock, Settings, X } from "lucide-react";
import { ActionButton, Questy } from "@/components/ui";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { saveHomeProfile } from "@/lib/account";
import { HIGH_SCHOOLS, MAJORS } from "@/onboarding/data";
import { useOnboarding } from "@/onboarding/store";
import type { ClassSlot, ExamScore, ImprovementSeries, Letter, Profile } from "@/onboarding/types";
import { nextTier, tierFor, RANK_TIERS } from "@/lib/rank";
import { activityScores, displayedScores, gradeName, isSenior, recomputeScores } from "@/lib/scoring";
import { cn } from "@/lib/utils";

type Tab = "home" | "dream" | "questy" | "discover" | "update";
type Sheet =
  | "home"
  | "settings"
  | "edit"
  | "major"
  | "rank"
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

export function HomeTab({ setTab, onSheet }: { setTab: (tab: Tab) => void; onSheet: (open: boolean) => void }) {
  const { profile, update } = useOnboarding();
  const [sheet, setSheet] = useState<Sheet>("home");
  const [metric, setMetric] = useState<Metric | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const scores = displayedScores(profile);
  const tier = tierFor(scores.overall);
  const senior = isSenior(profile.grade);
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.name;

  useEffect(() => {
    onSheet(sheet !== "home");
  }, [onSheet, sheet]);

  function commit(patch: Partial<Profile>) {
    const next = { ...profile, ...patch };
    const savedScores = recomputeScores(next);
    const rankTier = tierFor(savedScores.overall).name;
    const improvementSeries = pushSeries(next.improvementSeries, savedScores);
    const full = { ...patch, savedScores, rankTier, improvementSeries };
    update(full);
    void saveHomeProfile({ ...next, ...full });
  }

  function savePhoto(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") commit({ photo: reader.result });
    };
    reader.readAsDataURL(file);
  }

  if (sheet === "settings") {
    return (
      <SettingsScreen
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
        {sheet === "edit" ? <EditProfile profile={profile} onSave={(patch) => { commit(patch); setSheet("home"); }} /> : null}
        {sheet === "major" ? <MajorSearch current={profile.major} onSave={(major) => { commit({ major }); setSheet("home"); }} /> : null}
        {sheet === "rank" ? <RankScreen ovr={scores.overall} /> : null}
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

  const metrics: Metric[] = senior
    ? ["academics", "testing", "activities", "essay", "letters", "improvement"]
    : ["academics", "testing", "activities", "letters", "improvement", "essay"];

  return (
    <div>
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-c)]">Dashboard</p>
          <h1 className="mt-2">Hi, {(profile.firstName || fullName).trim().split(" ")[0] || "there"}</h1>
        </div>
        <button type="button" aria-label="Settings" onClick={() => setSheet("settings")} className="glass grid h-11 w-11 place-items-center rounded-full text-[var(--ink)]">
          <Settings size={18} strokeWidth={1.75} />
        </button>
      </header>

      <section className="home-hero tilt relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="relative flex flex-wrap items-center gap-6">
          <button type="button" aria-label="Choose profile photo" onClick={() => photoRef.current?.click()} className="avatar-ring grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full text-3xl text-[var(--ink)]" style={{ fontFamily: "var(--display)" }}>
            {profile.photo ? <img src={profile.photo} alt="" className="h-full w-full object-cover" /> : initials(fullName)}
          </button>
          <div className="min-w-0 flex-1">
            <button type="button" onClick={() => setSheet("edit")} className="block truncate text-[28px] font-semibold leading-none tracking-[-0.03em] text-[var(--ink)]" style={{ fontFamily: "var(--display)" }}>
              @{profile.username.trim() || "username"}
            </button>
            <button type="button" onClick={() => setSheet("rank")} className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: tier.color }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: tier.color, boxShadow: `0 0 10px ${tier.color}` }} />
              {tier.name}
            </button>
          </div>
          <div className="ovr-dial relative grid h-[120px] w-[120px] shrink-0 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="url(#ovrGrad)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(scores.overall / 100) * 326.7} 326.7`} className="transition-[stroke-dasharray] duration-1000" />
              <defs>
                <linearGradient id="ovrGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8cc8ff" />
                  <stop offset="100%" stopColor="#1f5bff" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-center">
              <p className="text-[38px] font-bold leading-none tracking-[-0.05em]" style={{ fontFamily: "var(--display)" }}>{scores.overall}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">OVR</p>
            </div>
          </div>
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => savePhoto(event.target.files?.[0])}
          />
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map((id) => {
          const locked = id === "essay" && !senior;
          const value = metricValue(id, scores);
          const numeric = typeof value === "number" ? value : Number(value);
          return (
            <button
              key={id}
              type="button"
              disabled={locked}
              onClick={() => {
                if (!locked) setMetric(id);
              }}
              className={cn("metric-tile card text-left", locked && "opacity-70")}
            >
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--ink-3)]">{metricLabel(id)}</p>
              {locked ? (
                <>
                  <Lock className="mt-3 text-[var(--ink-3)]" size={18} />
                  <p className="mt-2 text-[12.5px] text-[var(--ink-3)]">Unlocks in senior year.</p>
                </>
              ) : (
                <>
                  <p className="mt-2 text-[40px] font-bold leading-none tracking-[-0.05em]" style={{ fontFamily: "var(--display)" }}>{value}</p>
                  {Number.isFinite(numeric) ? (
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                      <div className="progress-fill h-full rounded-full" style={{ width: `${Math.max(3, Math.min(100, numeric))}%` }} />
                    </div>
                  ) : null}
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <DetailCard kicker="MAJOR" title={profile.major || "—"} onClick={() => setSheet("major")} />
        <DetailCard kicker="RANK" title={tier.name} onClick={() => setSheet("rank")} />
        <DetailCard
          kicker={gradeName(profile.grade).toUpperCase() || "UNKNOWN"}
          title={profile.school.trim() || "Complete Profile"}
          onClick={() => setSheet("school")}
        />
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
  if (sheet === "rank") return "Rank";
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

function DetailCard({ kicker, title, onClick }: { kicker: string; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="card group flex items-center justify-between px-5 py-4 text-left">
      <span>
        <span className="block text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-c)]">{kicker}</span>
        <span className="mt-1 block text-[18px] font-medium tracking-[-0.01em] text-[var(--ink)]">{title}</span>
      </span>
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06] text-[var(--ink-3)] transition group-hover:translate-x-0.5 group-hover:text-[var(--ink)]">
        <ChevronRight size={18} />
      </span>
    </button>
  );
}

function EditProfile({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => void }) {
  const [firstName, setFirstName] = useState(profile.firstName || profile.name.split(" ")[0] || "");
  const [lastName, setLastName] = useState(profile.lastName || profile.name.split(" ").slice(1).join(" "));
  const [username, setUsername] = useState(profile.username);
  const [photo, setPhoto] = useState(profile.photo);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
        onSave({ firstName: firstName.trim(), lastName: lastName.trim(), name, username: username.trim(), photo });
      }}
    >
      <label className="mx-auto grid h-28 w-28 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#121833] text-3xl font-black">
        {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials([firstName, lastName].join(" "))}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") setPhoto(reader.result);
            };
            reader.readAsDataURL(file);
          }}
        />
      </label>
      <Field label="First name" value={firstName} onChange={setFirstName} />
      <Field label="Last name" value={lastName} onChange={setLastName} />
      <Field label="Username" value={username} onChange={setUsername} />
      <ActionButton type="submit">Save Changes</ActionButton>
    </form>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="field">
      <input aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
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

function RankScreen({ ovr }: { ovr: number }) {
  const current = tierFor(ovr);
  const upcoming = nextTier(current);
  const span = current.max - current.min || 1;
  const progress = Math.min(100, Math.max(0, ((ovr - current.min) / span) * 100));
  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-[22px] border border-[#243056] bg-[rgb(14,22,52)] px-5 py-5">
        <p className="text-[13px] font-extrabold tracking-[0.14em] text-[#8ea0ff]">CURRENT TIER</p>
        <h2 className="mt-2 text-[32px] font-black" style={{ color: current.color }}>{current.name}</h2>
        <p className="mt-1 text-[16px] font-bold text-[#d5d8ea]">{current.min}–{current.max}</p>
        <p className="mt-3 text-[28px] font-black">{ovr} OVR</p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#2a3358]">
          <div className="h-full rounded-full" style={{ width: `${progress}%`, background: current.color }} />
        </div>
        <p className="mt-2 text-[14px] font-bold text-[#b7bdd2]">
          {upcoming ? `Progress toward ${upcoming.name}` : "Top tier"}
        </p>
      </section>
      {RANK_TIERS.map((tier) => (
        <div key={tier.name} className={cn("rounded-[22px] border px-5 py-4", tier.name === current.name ? "border-[#8ea0ff] bg-[#182044]" : "border-[#243056] bg-[rgb(14,22,52)]")}>
          <p className="text-[20px] font-black" style={{ color: tier.color }}>{tier.name}</p>
          <p className="text-[14px] font-bold text-[#b7bdd2]">{tier.min}–{tier.max}</p>
        </div>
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
  const [unweighted, setUnweighted] = useState(profile.gpaUnweighted);
  const [weighted, setWeighted] = useState(profile.gpaWeighted);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          classes: classes.filter((item) => item.name.trim()),
          gpaUnweighted: unweighted.trim(),
          gpaWeighted: weighted.trim(),
          gpaPrevious: profile.gpaUnweighted,
        });
      }}
    >
      <Field label="Unweighted GPA" value={unweighted} onChange={setUnweighted} />
      <Field label="Weighted GPA" value={weighted} onChange={setWeighted} />
      {classes.map((item, index) => (
        <div key={index} className="grid grid-cols-[1fr_90px] gap-2">
          <Field label="Class" value={item.name} onChange={(name) => setClasses(replace(classes, index, { ...item, name }))} />
          <Field label="Grade %" value={item.grade} onChange={(grade) => setClasses(replace(classes, index, { ...item, grade }))} />
        </div>
      ))}
      <button type="button" onClick={() => setClasses([...classes, { name: "", grade: "", standing: "" }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add class
      </button>
      <ActionButton type="submit">Save</ActionButton>
    </form>
  );
}

function TestingEditor({ profile, onSave }: { profile: Profile; onSave: (patch: Partial<Profile>) => void }) {
  const [sat, setSat] = useState(profile.sat);
  const [act, setAct] = useState(profile.act);
  const [apTests, setAp] = useState<ExamScore[]>(profile.apTests.length ? profile.apTests : [{ name: "", score: "" }]);
  const [ibTests, setIb] = useState<ExamScore[]>(profile.ibTests.length ? profile.ibTests : [{ name: "", score: "" }]);
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({
          sat: sat.trim(),
          act: act.trim(),
          apTests: apTests.filter((exam) => exam.name.trim()),
          ibTests: ibTests.filter((exam) => exam.name.trim()),
        });
      }}
    >
      <Field label="SAT" value={sat} onChange={setSat} />
      <Field label="ACT" value={act} onChange={setAct} />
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
      <ActionButton type="submit">Save</ActionButton>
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
  const [cards, setCards] = useState(profile.activityCards.filter((card) => card.name.trim()).concat([{ name: "", role: "", impact: "", duration: "", unit: "years" as const }]));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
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
      <ActionButton type="submit">Save</ActionButton>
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
  const [letters, setLetters] = useState<Letter[]>(profile.letters.filter((letter) => letter.name.trim()).concat([{ name: "", how: "", impact: "", score: 0 }]));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(letters.filter((letter) => letter.name.trim()));
      }}
    >
      {letters.map((letter, index) => (
        <div key={index} className="grid grid-cols-[1fr_90px] gap-2">
          <Field label="Recommender" value={letter.name} onChange={(name) => setLetters(replace(letters, index, { ...letter, name }))} />
          <Field
            label="Score"
            value={letter.score ? String(letter.score) : ""}
            onChange={(value) => setLetters(replace(letters, index, { ...letter, score: Number(value) || 0 }))}
          />
        </div>
      ))}
      <button type="button" onClick={() => setLetters([...letters, { name: "", how: "", impact: "", score: 0 }])} className="text-left text-[15px] font-extrabold text-[#8ea0ff]">
        Add recommender
      </button>
      <ActionButton type="submit">Save</ActionButton>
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
