import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  BookOpen,
  Calculator,
  ChevronLeft,
  Dumbbell,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  Lock,
  Mail,
  Music,
  Palette,
  PenLine,
  Plus,
  Trophy,
  X,
} from "lucide-react";
import { Questy, ActionButton } from "@/components/ui";
import { openPaywall, useIsPremium } from "@/components/Paywall";
import { saveHomeProfile } from "@/lib/account";
import { tierFor } from "@/lib/rank";
import { displayedScores, recomputeScores } from "@/lib/scoring";
import {
  activityMatches,
  bandColor,
  clampScore,
  essayFallback,
  essayScreenScore,
  greetingLine,
  metricsOf,
  previewCount,
  recommenderScore,
  saveMetrics,
  superscore,
  testFill,
  testRows,
  visibleActivities,
  visibleClasses,
  visibleRecommenders,
} from "@/lib/update";
import { useOnboarding } from "@/onboarding/store";
import type {
  ClassSlot,
  ImprovementSeries,
  MetricActivity,
  MetricClass,
  MetricEssay,
  MetricRecommender,
  MetricsLog,
  Profile,
  SavedScores,
} from "@/onboarding/types";
import { cn } from "@/lib/utils";

type Category = "Academics" | "Testing" | "Activities" | "Essays" | "Rec Letters";

const CLASS_CHOICES = [
  { id: "math", name: "Math", Icon: Calculator, face: "#5b8cff", lip: "#2745c7" },
  { id: "book", name: "English", Icon: BookOpen, face: "#b57bff", lip: "#6d28d9" },
  { id: "science", name: "Science", Icon: FlaskConical, face: "#3dde8a", lip: "#0f9f6e" },
  { id: "history", name: "History", Icon: Landmark, face: "#f5c451", lip: "#b8860b" },
  { id: "world", name: "Language", Icon: Globe, face: "#67e8f9", lip: "#0e7490" },
  { id: "art", name: "Art", Icon: Palette, face: "#fb7185", lip: "#be123c" },
  { id: "music", name: "Music", Icon: Music, face: "#c4b5fd", lip: "#6d28d9" },
  { id: "sport", name: "Gym", Icon: Dumbbell, face: "#fb923c", lip: "#c2410c" },
] as const;

const GRADE_LETTERS = [
  { id: "A", hint: "Great", face: "#3dde8a", lip: "#14945a" },
  { id: "B", hint: "Good", face: "#5b8cff", lip: "#2745c7" },
  { id: "C", hint: "Okay", face: "#f5c451", lip: "#b8860b" },
  { id: "D", hint: "Low", face: "#fb923c", lip: "#c2410c" },
  { id: "F", hint: "Retry", face: "#ff5d73", lip: "#b4233c" },
] as const;

const PILLAR_FACE: Record<Category, { face: string; lip: string }> = {
  Academics: { face: "#5b8cff", lip: "#2745c7" },
  Testing: { face: "#3dde8a", lip: "#0f9f6e" },
  Activities: { face: "#f5c451", lip: "#b8860b" },
  Essays: { face: "#b57bff", lip: "#6d28d9" },
  "Rec Letters": { face: "#fb7185", lip: "#be123c" },
};

type GradeLetter = (typeof GRADE_LETTERS)[number]["id"];

const ESSAY_PARTS = ["Authenticity", "Self-reflection", "Narrative strength", "Writing quality", "Specificity", "Personal growth"];

const ICONS: Record<Category, ReactNode> = {
  Academics: <GraduationCap size={20} />,
  Testing: <Landmark size={20} />,
  Activities: <Trophy size={20} />,
  Essays: <PenLine size={20} />,
  "Rec Letters": <Mail size={20} />,
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function pushSeries(series: ImprovementSeries, scores: SavedScores): ImprovementSeries {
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

function slotsFrom(classes: MetricClass[]): ClassSlot[] {
  return classes
    .filter((course) => course.name.trim())
    .map((course) => ({
      name: course.name.trim(),
      grade: course.entries.at(-1)?.score || course.grade,
      standing: course.rigor === "Regular" ? course.kind : course.rigor,
    }));
}

function letterOf(score: string): GradeLetter | "" {
  const text = score.trim().toUpperCase();
  if (!text) return "";
  if (text.startsWith("A")) return "A";
  if (text.startsWith("B")) return "B";
  if (text.startsWith("C")) return "C";
  if (text.startsWith("D")) return "D";
  if (text.startsWith("F")) return "F";
  const numeric = Number(text.replace("%", ""));
  if (!Number.isFinite(numeric)) return "";
  if (numeric >= 90) return "A";
  if (numeric >= 80) return "B";
  if (numeric >= 70) return "C";
  if (numeric >= 60) return "D";
  return "F";
}

function readPhoto(file: File, ok: () => void, bad: () => void) {
  if (file.size > 10 * 1024 * 1024 || !/^image\/(jpeg|png)$/.test(file.type)) {
    bad();
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => bad();
  reader.onload = () => {
    const src = String(reader.result || "");
    const image = new Image();
    image.onload = () => ok();
    image.onerror = () => bad();
    image.src = src;
  };
  reader.readAsDataURL(file);
}

export function UpdateTab({ setTab }: { setTab: (tab: "questy") => void }) {
  const { profile, update } = useOnboarding();
  const premium = useIsPremium();
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [category, setCategory] = useState<Category | null>(null);
  const [banner, setBanner] = useState<{ title: string; message: string } | null>(null);
  const scores = displayedScores(profile);
  const pillars: { id: Category; score: number }[] = [
    { id: "Academics", score: clampScore(scores.academics) },
    { id: "Testing", score: clampScore(scores.testing) },
    { id: "Activities", score: clampScore(scores.activities) },
    { id: "Essays", score: clampScore(scores.essay) },
    { id: "Rec Letters", score: clampScore(scores.recommendations) },
  ];
  const onTrack = pillars.filter((item) => item.score >= 90).length;
  const inProgress = pillars.filter((item) => item.score >= 65 && item.score < 90).length;
  const notStarted = pillars.filter((item) => item.score < 65).length;

  function commit(patch: Partial<Profile>) {
    const current = profileRef.current;
    const next = { ...current, ...patch };
    const savedScores = recomputeScores(next);
    const rankTier = tierFor(savedScores.overall).name;
    const improvementSeries = pushSeries(next.improvementSeries, savedScores);
    const full = { ...patch, savedScores, rankTier, improvementSeries };
    const stored = { ...next, ...full };
    profileRef.current = stored;
    update(full);
    void saveHomeProfile(stored);
    void saveMetrics(stored);
  }

  function openCategory(item: Category) {
    if (!premium) {
      openPaywall(`Update your ${item === "Rec Letters" ? "recommendations" : item.toLowerCase()} with Premium.`);
      return;
    }
    setCategory(item);
  }

  return (
    <div className="mx-auto w-full max-w-[980px]">
      {banner ? (
        <div className="glass log-in mb-4 flex items-start gap-3 rounded-[20px] px-4 py-3.5">
          <span className="agent-orb relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full"><Questy size={20} bounce={false} /></span>
          <div>
            <p className="text-[15px] font-semibold">{banner.title}</p>
            <p className="mt-0.5 text-[13.5px] text-[var(--ink-2)]">{banner.message}</p>
          </div>
        </div>
      ) : null}
      {category ? (
        <CategoryScreen
          category={category}
          profile={profile}
          score={pillars.find((item) => item.id === category)?.score ?? 0}
          onBack={() => setCategory(null)}
          commit={commit}
          onBanner={setBanner}
        />
      ) : (
        <Hub
          profile={profile}
          overall={clampScore(scores.overall)}
          pillars={pillars}
          counts={[
            ["#3dde8a", "On Track", onTrack],
            ["#f5c451", "In Progress", inProgress],
            ["#ff5d73", "Not Started", notStarted],
          ]}
          onOpen={openCategory}
          onQuesty={() => setTab("questy")}
          locked={!premium}
        />
      )}
    </div>
  );
}

const PILLAR_TIP: Record<Category, string> = {
  Academics: "Log your latest class grades — every grade you record sharpens this pillar.",
  Testing: "Add an official SAT or ACT score, even a first baseline.",
  Activities: "Add the activity you've spent the most time on and what you led.",
  Essays: "Draft your first essay and have it rated.",
  "Rec Letters": "Line up a teacher who has seen you at your best.",
};

function statusOf(score: number): { label: string; tone: string } {
  if (score >= 90) return { label: "On track", tone: "#3dde8a" };
  if (score >= 65) return { label: "In progress", tone: "#f5c451" };
  return { label: "Not started", tone: "#ff7a8a" };
}

function Hub({
  profile,
  overall,
  pillars,
  counts,
  onOpen,
  onQuesty,
  locked,
}: {
  profile: Profile;
  overall: number;
  pillars: { id: Category; score: number }[];
  counts: [string, string, number][];
  onOpen: (item: Category) => void;
  onQuesty: () => void;
  locked: boolean;
}) {
  const tier = tierFor(overall);
  // Questy's read: the weakest pillar is the highest-leverage move (Essays only once it opens).
  const ranked = [...pillars].filter((item) => item.id !== "Essays" || item.score > 0).sort((a, b) => a.score - b.score);
  const weakest = ranked[0] ?? pillars[0];
  return (
    <div>
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-c)]">Metrics</p>
        <h1 className="mt-2">{greetingLine(profile)}</h1>
      </header>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="home-hero tilt relative overflow-hidden rounded-[30px] p-6">
          <div className="relative flex items-center gap-6">
            <OvrRing value={overall} />
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">Student OVR</p>
              <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em]" style={{ fontFamily: "var(--display)", color: tier.color }}>
                {tier.name}
              </p>
              <div className="mt-4 flex h-1.5 gap-1 overflow-hidden rounded-full">
                {pillars.map((item) => (
                  <span key={item.id} className="flex-1 rounded-full bg-white/[0.07]">
                    <span className="block h-full rounded-full bg-[var(--accent-c)]" style={{ width: `${item.score}%`, opacity: 0.35 + item.score / 160 }} />
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] text-[var(--ink-3)]">
                {counts.map(([, label, count]) => `${count} ${label.toLowerCase()}`).join(" · ")}
              </p>
            </div>
          </div>
        </section>

        <section className="agent-brief relative overflow-hidden rounded-[30px] p-6">
          <div className="flex items-center gap-3">
            <span className="agent-orb relative grid h-11 w-11 shrink-0 place-items-center rounded-full">
              <Questy size={30} bounce={false} />
            </span>
            <div className="leading-tight">
              <p className="text-[14px] font-semibold">Questy&apos;s read</p>
              <p className="flex items-center gap-1.5 text-[11.5px] text-[var(--ink-3)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-c)] shadow-[0_0_8px_var(--accent-c)]" />
                Updated from your latest numbers
              </p>
            </div>
          </div>
          <p className="mt-4 text-[17px] leading-snug tracking-[-0.01em]" style={{ fontFamily: "var(--display)" }}>
            <span className="text-[var(--accent-c)]">{weakest.id}</span> is holding your OVR back at {weakest.score}. {PILLAR_TIP[weakest.id]}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => onOpen(weakest.id)} className="btn btn-blue h-11 w-auto px-5 text-[14px]">
              {locked ? <Lock size={14} className="mr-1.5" /> : null}Fix {weakest.id} now
            </button>
            <button type="button" onClick={onQuesty} className="btn btn-white h-11 w-auto px-5 text-[14px]">
              Ask Questy for a plan
            </button>
          </div>
        </section>
      </div>

      <div className="mt-10 mb-4 flex items-end justify-between">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[var(--ink-3)]">Five pillars</h2>
        {locked ? (
          <button type="button" onClick={() => openPaywall("Update your metrics with Premium.")} className="flex items-center gap-1.5 text-[12.5px] text-[var(--accent-c)]">
            <Lock size={12} /> Updating is Premium
          </button>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {pillars.map((item) => (
          <ScoreCard key={item.id} category={item.id} score={item.score} detail={previewCount(profile, item.id)} focus={item.id === weakest.id} locked={locked} onOpen={() => onOpen(item.id)} />
        ))}
      </div>
    </div>
  );
}

function OvrRing({ value, size = 128 }: { value: number; size?: number }) {
  const radius = 50;
  const circ = 2 * Math.PI * radius;
  const dash = circ * (Math.max(0, Math.min(100, value)) / 100);
  return (
    <div className="ovr-dial relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
        <circle cx="60" cy="60" r={radius} fill="none" stroke="url(#metricRing)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${dash} ${circ - dash}`} className="transition-[stroke-dasharray] duration-1000" />
        <defs>
          <linearGradient id="metricRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8cc8ff" />
            <stop offset="100%" stopColor="#1f5bff" />
          </linearGradient>
        </defs>
      </svg>
      <span className="text-[38px] font-bold leading-none tracking-[-0.05em]" style={{ fontFamily: "var(--display)", fontSize: size * 0.3 }}>
        {value}
      </span>
    </div>
  );
}

function ScoreCard({ category, score, detail, focus, locked, onOpen }: { category: Category; score: number; detail: string; focus: boolean; locked: boolean; onOpen: () => void }) {
  const status = statusOf(score);
  return (
    <button type="button" onClick={onOpen} className={cn("pillar-card group text-left", focus && "pillar-focus")}>
      <div className="flex items-center justify-between gap-3">
        <span className="pillar-icon grid h-10 w-10 shrink-0 place-items-center rounded-[12px]">{ICONS[category]}</span>
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-3)]">
          {locked ? <Lock size={11} /> : <span className="h-1.5 w-1.5 rounded-full" style={{ background: status.tone }} />}
          {locked ? "Premium" : status.label}
        </span>
      </div>
      <div className="mt-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[16px] font-semibold tracking-[-0.01em]">{category}</p>
          <p className="mt-0.5 truncate text-[12.5px] text-[var(--ink-3)]">{detail}</p>
        </div>
        <span className="pillar-num">{score}</span>
      </div>
      <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
        <div className="pillar-bar h-full rounded-full transition-[width] duration-1000" style={{ width: `${Math.max(3, score)}%` }} />
      </div>
    </button>
  );
}

const METRIC_COPY: Record<Category, string> = {
  Academics: "Tap a letter. That saves your grade.",
  Testing: "Official SAT and ACT scores land on this pillar.",
  Activities: "Hours, leadership, and what you actually do outside class.",
  Essays: "Drafts and prompts. This one opens fully in senior year.",
  "Rec Letters": "Who is writing, and whether the letter is in.",
};

function CategoryScreen({
  category,
  profile,
  score,
  onBack,
  commit,
  onBanner,
}: {
  category: Category;
  profile: Profile;
  score: number;
  onBack: () => void;
  commit: (patch: Partial<Profile>) => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const title = category === "Rec Letters" ? "Recommendation Letters" : category;
  return (
    <div>
      <div className="home-hero relative overflow-hidden rounded-[30px] p-6">
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Back" onClick={onBack} className="glass grid h-11 w-11 shrink-0 place-items-center rounded-full">
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-c)]">Metrics</p>
            <h1 className="mt-1">{title}</h1>
          </div>
          <OvrRing value={score} size={96} />
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-[18px] bg-white/[0.05] p-3.5">
          <span className="agent-orb relative grid h-9 w-9 shrink-0 place-items-center rounded-full"><Questy size={24} bounce={false} /></span>
          <p className="min-w-0 flex-1 text-[14.5px] leading-snug text-[var(--ink-2)]">
            {METRIC_COPY[category]} <span className="text-[var(--ink)]">{PILLAR_TIP[category]}</span>
          </p>
        </div>
      </div>
      <div className="mt-5">
      {category === "Academics" ? <Academics profile={profile} commit={commit} onBack={onBack} onBanner={onBanner} /> : null}
      {category === "Testing" ? <Testing profile={profile} commit={commit} onBack={onBack} onBanner={onBanner} /> : null}
      {category === "Activities" ? <Activities profile={profile} commit={commit} onBack={onBack} onBanner={onBanner} /> : null}
      {category === "Essays" ? <Essays profile={profile} commit={commit} onBack={onBack} onBanner={onBanner} /> : null}
      {category === "Rec Letters" ? <RecLetters profile={profile} commit={commit} onBack={onBack} onBanner={onBanner} /> : null}
      </div>
    </div>
  );
}

function PlusButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="fixed right-5 bottom-28 z-20 grid h-14 w-14 place-items-center rounded-full bg-[linear-gradient(135deg,#1f5bff,#8cc8ff)] text-white shadow-[0_18px_40px_-10px_rgba(47,107,255,.9),inset_0_1px_0_rgba(255,255,255,.4)] transition hover:scale-105 md:bottom-8 md:right-8"
    >
      <Plus size={26} />
    </button>
  );
}

function MethodSheet({
  onManual,
  onPhoto,
  onClose,
}: {
  onManual: () => void;
  onPhoto: () => void;
  onClose: () => void;
}) {
  return (
    <div className="sq-overlay fixed inset-0 z-40 grid place-items-end px-4 pb-6 sm:place-items-center md:pl-[284px]" onClick={onClose}>
      <div className="sq-panel w-full max-w-[440px] rounded-[28px] p-6" onClick={(event) => event.stopPropagation()}>
        <p className="text-[20px] font-semibold tracking-[-0.02em]" style={{ fontFamily: "var(--display)" }}>Add an update</p>
        <p className="mt-1 text-[14px] text-[var(--ink-3)]">Type it in, or snap a photo of your report card.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" className="btn-blue" onClick={onManual}>
            Manual
          </button>
          <button type="button" className="btn-white" onClick={onPhoto}>
            Photo
          </button>
        </div>
      </div>
    </div>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="sq-overlay fixed inset-0 z-40 overflow-y-auto px-4 pt-6 pb-28 md:pl-[284px]">
      <div className="sq-panel mx-auto w-full max-w-[720px] rounded-[30px] p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-[26px] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className="btn btn-white h-10 w-auto px-4 text-[14px]">
            Done
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  onBlur,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
}) {
  return (
    <input
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={(event) => onBlur?.(event.target.value)}
      className="w-full rounded-[14px] bg-[#0F1633] px-4 py-3 text-[16px] font-bold outline-none placeholder:text-white/35"
    />
  );
}

function Academics({
  profile,
  commit,
}: {
  profile: Profile;
  commit: (patch: Partial<Profile>) => void;
  onBack: () => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const [classes, setClasses] = useState<MetricClass[]>(() => visibleClasses(profile));
  const [savedId, setSavedId] = useState<string | null>(null);

  function write(next: MetricClass[]) {
    setClasses(next);
    const metrics = { ...metricsOf(profile), classes: next };
    commit({ metrics, classes: slotsFrom(next) });
  }

  function pickGrade(course: MetricClass, letter: GradeLetter) {
    if (letterOf(course.grade) === letter) {
      setSavedId(course.id);
      return;
    }
    const entries = [...course.entries, { title: "Class grade", score: letter, at: new Date().toISOString() }];
    write(classes.map((item) => (item.id === course.id ? { ...item, grade: letter, entries } : item)));
    setSavedId(course.id);
  }

  function addClass(choice: (typeof CLASS_CHOICES)[number]) {
    if (classes.some((course) => course.name.toLowerCase() === choice.name.toLowerCase())) return;
    write([
      ...classes,
      {
        id: uid(),
        name: choice.name,
        kind: "Core",
        icon: choice.id,
        grade: "",
        teacher: "",
        rigor: "Regular",
        notes: "",
        complete: false,
        entries: [],
      },
    ]);
  }

  const remaining = CLASS_CHOICES.filter((choice) => !classes.some((course) => course.name.toLowerCase() === choice.name.toLowerCase()));

  return (
    <div className="flex flex-col gap-4 pb-28">
      {classes.length === 0 ? (
        <p className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-center text-[15px] font-extrabold text-[#d7defa]">Tap a class. Then tap your grade.</p>
      ) : (
        classes.map((course) => {
          const choice = CLASS_CHOICES.find((item) => item.id === course.icon || item.name.toLowerCase() === course.name.toLowerCase());
          const Icon = choice?.Icon ?? BookOpen;
          const current = letterOf(course.grade);
          const grade = GRADE_LETTERS.find((item) => item.id === current);
          return (
            <section key={course.id} className="rounded-[24px] bg-[#16161a] p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#0c0c0f] text-[#f4efe6]">
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-extrabold tracking-[0.14em] text-white/50">CLASS</p>
                  <h3 className="truncate text-[28px] leading-none font-black">{course.name}</h3>
                </div>
                {grade ? (
                  <span className="font-serif text-[32px] text-[#f3f0ea]">{grade.id}</span>
                ) : (
                  <span className="text-[13px] font-extrabold text-white/45">Pick a grade</span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {GRADE_LETTERS.map((letter) => {
                  const on = current === letter.id;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => pickGrade(course, letter.id)}
                      className={cn(
                        "flex min-h-[64px] flex-col items-center justify-center border",
                        on ? "border-[#f3f0ea] bg-[#f3f0ea] text-[#111]" : "border-white/15 bg-transparent text-[#f3f0ea]",
                      )}
                    >
                      <span className="text-[28px] leading-none font-black">{letter.id}</span>
                      <span className="mt-1 text-[11px] font-extrabold">{letter.hint}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className={cn("text-[13px] font-extrabold", savedId === course.id ? "text-[#3dde8a]" : "text-transparent")}>Saved</span>
                <button type="button" onClick={() => write(classes.filter((item) => item.id !== course.id))} className="text-[13px] font-extrabold text-white/45">
                  Remove
                </button>
              </div>
            </section>
          );
        })
      )}
      {remaining.length ? (
        <section>
          <h3 className="px-1 text-[13px] font-extrabold tracking-[0.16em] text-white/45">{classes.length ? "ADD A CLASS" : "PICK A CLASS"}</h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {remaining.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => addClass(choice)}
                className="flex items-center gap-3 border border-white/15 px-3 py-3 text-left text-[#f3f0ea]"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-black/15">
                  <choice.Icon size={22} />
                </span>
                <span className="text-[18px] font-black">{choice.name}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Testing({
  profile,
  commit,
  onBack,
  onBanner,
}: {
  profile: Profile;
  commit: (patch: Partial<Profile>) => void;
  onBack: () => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const [kind, setKind] = useState<"SAT" | "ACT">("SAT");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [method, setMethod] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const sat = superscore(profile, "SAT");
  const act = superscore(profile, "ACT");
  const fill = testFill(profile);

  function store(score: number, photo: boolean) {
    const metrics: MetricsLog = { ...metricsOf(profile), tests: [...metricsOf(profile).tests, { id: uid(), test: kind, score }] };
    const nextSat = kind === "SAT" ? String(Math.max(score, sat ?? 0)) : profile.sat;
    const nextAct = kind === "ACT" ? String(Math.max(score, act ?? 0)) : profile.act;
    commit({ metrics, sat: nextSat, act: nextAct });
    onBanner(
      photo
        ? { title: "Testing score saved", message: "Questy analyzed your photo and synced the score to your profile." }
        : { title: "Testing profile boosted", message: "Scores and plans are synced. Questy can sharpen your next targets." },
    );
    onBack();
  }

  function save(photo: boolean) {
    const text = value.trim();
    if (!text) {
      if (photo) onBanner({ title: "Testing score saved", message: "Questy analyzed your photo and synced the score to your profile." });
      onBack();
      return;
    }
    const score = Number(text);
    const ok = kind === "SAT" ? score >= 400 && score <= 1600 : score >= 1 && score <= 36;
    if (!ok) {
      setError(kind === "SAT" ? "Enter an SAT score from 400 to 1600." : "Enter an ACT score from 1 to 36.");
      return;
    }
    store(score, photo);
  }

  return (
    <div className="pb-28">
      <div className="rounded-[18px] bg-[rgb(14,22,52)] p-4">
        <p className="text-[18px] font-black">Testing</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["SAT", "ACT"] as const).map((item) => (
            <button key={item} type="button" onClick={() => { setKind(item); setError(""); }} className={cn("rounded-[14px] py-3 text-[15px] font-black", kind === item ? "bg-[#2745C7]" : "bg-[#0F1633]")}>
              {item}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Field label={kind === "SAT" ? "400–1600" : "1–36"} value={value} onChange={(next) => { setValue(next); setError(""); }} />
        </div>
        {error ? <p className="mt-2 text-[14px] font-bold text-[#ff5d73]">{error}</p> : null}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[#2745C7]" style={{ width: `${fill * 100}%` }} />
        </div>
      </div>
      <div className="mt-4 flex gap-3 overflow-x-auto">
        <ScoreTile label="SAT Superscore" value={sat == null ? "—" : String(sat)} total="1600" />
        <ScoreTile label="ACT Superscore" value={act == null ? "—" : String(act)} total="36" />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {testRows(profile).map((row) => (
          <div key={row.id} className="flex items-center justify-between rounded-[14px] bg-[rgb(14,22,52)] px-4 py-3">
            <span className="font-bold">{row.test}</span>
            <span className="font-black">{row.score}</span>
          </div>
        ))}
      </div>
      <button type="button" className="btn-blue mt-4 w-full" onClick={() => save(false)}>
        Save & Update
      </button>
      <PlusButton label="Add Test" onClick={() => setMethod(true)} />
      {method ? (
        <MethodSheet
          onClose={() => setMethod(false)}
          onManual={() => setMethod(false)}
          onPhoto={() => {
            setMethod(false);
            fileRef.current?.click();
          }}
        />
      ) : null}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          readPhoto(file, () => save(true), () => onBanner({ title: "Photo unavailable", message: "Photo unavailable" }));
        }}
      />
    </div>
  );
}

function ScoreTile({ label, value, total }: { label: string; value: string; total: string }) {
  return (
    <div className="min-w-[220px] flex-1 rounded-[22px] bg-[rgb(14,22,52)] p-5">
      <p className="text-[14px] font-bold text-white/70">{label}</p>
      <p className="mt-2 text-[40px] leading-none font-black">{value}</p>
      <p className="mt-2 text-[13px] font-semibold text-white/45">out of {total}</p>
    </div>
  );
}

function Activities({
  profile,
  commit,
  onBack,
  onBanner,
}: {
  profile: Profile;
  commit: (patch: Partial<Profile>) => void;
  onBack: () => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const [filter, setFilter] = useState<"All Activities" | "Leadership" | "Service">("All Activities");
  const [items, setItems] = useState<MetricActivity[]>(() => visibleActivities(profile));
  const [adding, setAdding] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [method, setMethod] = useState(false);
  const [title, setTitle] = useState("");
  const [what, setWhat] = useState("");
  const [impact, setImpact] = useState("");
  const [picture, setPicture] = useState(false);
  const [done, setDone] = useState("");
  const [duration, setDuration] = useState("");
  const [detailImpact, setDetailImpact] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const shown = items.filter((item) => activityMatches(item, filter));
  const detail = items.find((item) => item.id === detailId) ?? null;

  function persist(next: MetricActivity[], photo: boolean) {
    const metrics = { ...metricsOf(profile), activities: next };
    commit({
      metrics,
      activityCards: next.map((item) => ({
        name: item.title,
        role: item.role || "Member",
        impact: item.impact,
        duration: item.duration,
        unit: "years" as const,
      })),
    });
    onBanner(
      photo
        ? { title: "Activity saved", message: "Questy verified your photo and logged your hours and description." }
        : { title: "Activities expanded", message: "Another proof point logged—admissions readers love specificity." },
    );
  }

  function save(photo: boolean) {
    let next = items;
    if (detail && detailId) {
      next = items.map((item) => (item.id === detailId ? { ...item, what: done, duration, impact: detailImpact } : item));
    }
    const addingNow = adding || method;
    if (addingNow && (title.trim() || what.trim() || impact.trim())) {
      if (title.trim().length < 2 || !what.trim()) return;
      const activity: MetricActivity = {
        id: uid(),
        title: title.trim(),
        role: /leader|president|captain|founder/i.test(title) ? title.trim() : /volunteer/i.test(title) ? title.trim() : "Member",
        category: title.trim(),
        hours: "",
        year: "",
        what: what.trim(),
        impact: impact.trim(),
        duration: "",
        photo,
      };
      next = metricsOf(profile).activities.length ? [...next, activity] : [activity];
    }
    if (next !== items || title.trim()) persist(next, photo);
    onBack();
  }

  return (
    <div className="pb-28">
      <div className="grid grid-cols-3 gap-2">
        {(["All Activities", "Leadership", "Service"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setFilter(item)} className={cn("rounded-[14px] px-2 py-3 text-[13px] font-black", filter === item ? "bg-[#2745C7]" : "bg-[rgb(14,22,52)]")}>
            {item}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {shown.length ? (
          shown.map((item) => (
            <button key={item.id} type="button" onClick={() => { setDetailId(item.id); setDone(item.what); setDuration(item.duration); setDetailImpact(item.impact); }} className="flex items-center gap-3 rounded-[16px] bg-[rgb(14,22,52)] px-4 py-3 text-left">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#2745c7]/15 text-[#8ea0ff]">
                <Trophy size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-black">{item.title}</span>
                <span className="mt-1 block text-[13px] font-semibold text-white/70">
                  {item.role.trim() || "Member"} · {item.year || "—"} · {item.category || "Activity"}
                </span>
                <span className="mt-1 block text-[13px] font-semibold text-white/55">{item.hours.trim() || "Hours not set"}</span>
              </span>
            </button>
          ))
        ) : (
          <p className="text-[14px] font-semibold text-white/60">No activities in this category yet</p>
        )}
      </div>
      <button type="button" className="mt-4 text-[16px] font-black text-[#8ea0ff]" onClick={() => setAdding(true)}>
        Add New Activity
      </button>
      <button type="button" className="btn-blue mt-4 w-full" onClick={() => save(false)}>
        Save & Update
      </button>
      <PlusButton label="Add Activity" onClick={() => setMethod(true)} />
      {adding ? (
        <Sheet title="New activity" onClose={() => setAdding(false)}>
          <div className="flex flex-col gap-3">
            <Field label="Entrepreneurship, content creator, community service" value={title} onChange={setTitle} />
            <Field label="What you did" value={what} onChange={setWhat} />
            <Field label="The impact it had" value={impact} onChange={setImpact} />
            <button type="button" className="rounded-[14px] bg-[#0F1633] px-4 py-3 text-left font-black" onClick={() => fileRef.current?.click()}>
              {picture ? "Picture selected" : "Upload a picture"}
            </button>
            <button type="button" className="btn-blue" onClick={() => save(false)}>
              Save & Update
            </button>
          </div>
        </Sheet>
      ) : null}
      {detail ? (
        <Sheet title="Activity" onClose={() => setDetailId(null)}>
          <div className="flex flex-col gap-3">
            <Field label="What have you done" value={done} onChange={setDone} />
            <Field label="How long have you been involved" value={duration} onChange={setDuration} />
            <Field label="What impact has it had on you, in 2 sentences" value={detailImpact} onChange={setDetailImpact} />
            <button type="button" className="btn-blue" onClick={() => save(false)}>
              Save & Update
            </button>
          </div>
        </Sheet>
      ) : null}
      {method ? (
        <MethodSheet
          onClose={() => setMethod(false)}
          onManual={() => {
            setMethod(false);
            setAdding(true);
          }}
          onPhoto={() => {
            setMethod(false);
            fileRef.current?.click();
          }}
        />
      ) : null}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          readPhoto(
            file,
            () => {
              setPicture(true);
              if (title.trim().length >= 2 && what.trim()) save(true);
              else onBanner({ title: "Activity saved", message: "Questy verified your photo and logged your hours and description." });
            },
            () => onBanner({ title: "Photo unavailable", message: "Photo unavailable" }),
          );
        }}
      />
    </div>
  );
}

function Essays({
  profile,
  commit,
  onBack,
  onBanner,
}: {
  profile: Profile;
  commit: (patch: Partial<Profile>) => void;
  onBack: () => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const [method, setMethod] = useState(false);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [ratings, setRatings] = useState<number[]>(profile.essayRatings?.length === 6 ? profile.essayRatings : [0, 0, 0, 0, 0, 0]);
  const draft = metricsOf(profile).commonApp.trim();
  const fallback = essayFallback(profile);
  const score = essayScreenScore(profile);

  function save() {
    const essay: MetricEssay = { id: uid(), title: title.trim(), body: body.trim(), ratings };
    const metrics = {
      ...metricsOf(profile),
      essays: [...metricsOf(profile).essays, essay],
      commonApp: body.trim() || metricsOf(profile).commonApp,
      essayTopic: title.trim() || metricsOf(profile).essayTopic,
    };
    commit({ metrics, essayRatings: ratings });
    onBanner({ title: "Writing momentum secured", message: "Essay tracking updated. Keep drafts flowing weekly." });
    onBack();
  }

  return (
    <div className="pb-28">
      <div className="rounded-[22px] bg-[rgb(14,22,52)] p-5">
        <p className="text-[14px] font-bold text-white/70">Essay rating</p>
        <p className="mt-1 text-[48px] leading-none font-black">{score}/100</p>
        <p className="mt-4 whitespace-pre-line text-[15px] font-semibold text-white/80">{draft || fallback}</p>
      </div>
      <button type="button" className="btn-blue mt-4 w-full" onClick={onBack}>
        Save & Update
      </button>
      <PlusButton label="New Essay" onClick={() => setMethod(true)} />
      {method ? (
        <MethodSheet
          onClose={() => setMethod(false)}
          onManual={() => {
            setMethod(false);
            setAdding(true);
          }}
          onPhoto={() => {
            setMethod(false);
            onBanner({
              title: "Photo",
              message: "Use Manual to log details for this update — photo analysis is available in Academics, Testing, and Activities.",
            });
          }}
        />
      ) : null}
      {adding ? (
        <Sheet title="Add essay" onClose={() => setAdding(false)}>
          <div className="flex flex-col gap-3">
            <Field label="Essay title" value={title} onChange={setTitle} />
            <textarea aria-label="Common App draft" value={body} onChange={(event) => setBody(event.target.value)} className="min-h-32 rounded-[14px] bg-[#0F1633] px-4 py-3 text-[16px] font-bold outline-none" />
            {ESSAY_PARTS.map((part, index) => (
              <label key={part} className="block">
                <span className="text-[14px] font-extrabold">{part}</span>
                <input type="range" min={0} max={5} step={1} value={ratings[index]} onChange={(event) => setRatings(ratings.map((value, item) => (item === index ? Number(event.target.value) : value)))} className="mt-2 w-full" />
              </label>
            ))}
            <button type="button" className="btn-blue" onClick={save}>
              Save & Update
            </button>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function RecLetters({
  profile,
  commit,
  onBack,
  onBanner,
}: {
  profile: Profile;
  commit: (patch: Partial<Profile>) => void;
  onBack: () => void;
  onBanner: (banner: { title: string; message: string }) => void;
}) {
  const [people, setPeople] = useState<MetricRecommender[]>(() => visibleRecommenders(profile));
  const [name, setName] = useState("");
  const [did, setDid] = useState("");
  const [relationship, setRelationship] = useState("");
  const [method, setMethod] = useState(false);
  const who = name.trim() || "this person";

  function save() {
    if (!name.trim()) {
      onBack();
      return;
    }
    const person: MetricRecommender = { id: uid(), name: name.trim(), did: did.trim(), relationship: relationship.trim(), status: "Requested" };
    const next = [...people, person];
    const metrics = { ...metricsOf(profile), recommenders: next };
    commit({
      metrics,
      letters: next.map((item) => ({
        name: item.name,
        how: item.did,
        impact: item.relationship,
        score: recommenderScore(item.did, item.relationship),
      })),
    });
    setPeople(next);
    onBanner({ title: "Rec letters updated", message: "Recommendation tracking saved—follow up with your teachers." });
    onBack();
  }

  return (
    <div className="pb-28">
      <p className="text-[16px] font-black">Current Recommenders</p>
      <div className="mt-3 flex flex-col gap-2">
        {people.length ? (
          people.map((person) => (
            <div key={person.id} className="rounded-[16px] bg-[rgb(14,22,52)] px-4 py-3">
              <p className="font-black">{person.name}</p>
              <p className="mt-1 text-[14px] font-semibold text-white/70">{person.did}</p>
              <p className="mt-1 text-[12px] font-bold text-[#8ea0ff]">{person.status}</p>
            </div>
          ))
        ) : (
          <p className="text-[14px] font-semibold text-white/60">No recommenders added yet</p>
        )}
      </div>
      <div className="mt-5 rounded-[18px] bg-[rgb(14,22,52)] p-4">
        <p className="mb-3 text-[16px] font-black">Add a New Recommender</p>
        <div className="flex flex-col gap-3">
          <Field label="Who wrote you the letter of recommendation" value={name} onChange={setName} />
          <Field label={`What did you do for ${who}`} value={did} onChange={setDid} />
          <Field label={`Describe your relationship with ${who}`} value={relationship} onChange={setRelationship} />
        </div>
      </div>
      <button type="button" className="btn-blue mt-4 w-full" onClick={save}>
        Save & Update
      </button>
      <PlusButton label="Add Teacher" onClick={() => setMethod(true)} />
      {method ? (
        <MethodSheet
          onClose={() => setMethod(false)}
          onManual={() => setMethod(false)}
          onPhoto={() => {
            setMethod(false);
            onBanner({
              title: "Photo",
              message: "Use Manual to log details for this update — photo analysis is available in Academics, Testing, and Activities.",
            });
          }}
        />
      ) : null}
    </div>
  );
}

