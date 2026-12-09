import { replaceActivityNames } from "@/lib/onboardingEvidence";
import { EvidenceScore } from "./EvidenceScreens";
import { saveHomeProfile } from "@/lib/account";
import { saveMetrics } from "@/lib/update";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  Calculator,
  Briefcase,
  Calendar,
  ChartColumn,
  ChevronDown,
  Clock,
  Dumbbell,
  FlaskConical,
  GraduationCap,
  Minus,
  Palette,
  Plus,
  Star,
  User,
  Users,
} from "lucide-react";
import { ServiceIcon } from "@/components/icons";
import { ActionButton, Chip, OptionRow, Range, Questy, Screen, SearchField, Toggle } from "@/components/ui";
import { ACTIVITY_CATEGORIES, IMPACT_LEVELS, ROLES, categoryLabel, orderedCategories } from "@/onboarding/data";
import { detailBubble, lineBubble } from "@/onboarding/i18n";
import { useOnboarding } from "@/onboarding/store";
import { cn } from "@/lib/utils";
import type { ActivityDetail } from "@/onboarding/types";

const ICONS: Record<string, ReactNode> = {
  clubs: <Users size={22} />,
  service: <ServiceIcon />,
  sports: <Dumbbell size={22} />,
  arts: <Palette size={22} />,
  academics: <GraduationCap size={22} />,
  work: <Briefcase size={22} />,
  research: <FlaskConical size={22} />,
};

export function ActivitiesScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const items = ACTIVITY_CATEGORIES.filter((item) => t(item.label).toLowerCase().includes(needle) || item.label.toLowerCase().includes(needle));

  function toggle(id: string) {
    const selected = profile.categories.includes(id);
    update({
      categories: selected ? profile.categories.filter((item) => item !== id) : [...profile.categories, id],
    });
  }

  const ordered = orderedCategories(profile.categories);

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.93}
      bubble={t("Tap every activity category that\napplies below.")}
      footer={
        <ActionButton
          enabled={true}
          onClick={() => ordered.length ? push({ step: "activity-lines", category: ordered[0] }) : push({step:"improvement"})}
        >
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="course-layout">
        <EvidenceScore section="activities"/>
        <p className="text-[14px] font-semibold text-[#c5c8d6]">{t("Select all that apply.")}</p>
        <SearchField icon={false} value={query} onChange={setQuery} placeholder={t("Search an activity")} />
        {items.map((item) => (
          <OptionRow
            key={item.id}
            selected={profile.categories.includes(item.id)}
            onClick={() => toggle(item.id)}
            icon={ICONS[item.id]}
            label={t(item.label)}
          />
        ))}
      </div>
    </Screen>
  );
}

export function ActivityLinesScreen({ category }: { category: string }) {
  const { t, locale, profile, update, push, progress } = useOnboarding();
  const [draft, setDraft] = useState("");
  const lines = profile.activities[category] ?? [];
  const label = t(categoryLabel(category));
  const ready = (lines.length > 0 || draft.trim().length >= 3) && (!draft.trim() || draft.trim().length >= 3);

  function commit(nextLines: string[]) {
    update(replaceActivityNames(profile, category, [...new Set(nextLines.map(n => n.trim()).filter(Boolean))]));
  }

  function continueNext() {
    const pending = draft.trim();
    const nextLines = pending ? [...lines, pending] : lines;
    if (!ready || !nextLines.length) return;
    commit(nextLines);
    setDraft("");
    push({ step: "activity-detail", category, index: 0 });
  }

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.95}
      bubble={lineBubble(locale, label)}
      footer={
        <ActionButton enabled={ready} onClick={continueNext}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="course-layout">
        <p className="course-eyebrow">{label}</p>
        <h2 className="course-title">What are you involved in?</h2>
        <p className="course-hint">Add each activity once. Next, you’ll describe your role and results.</p>
        {lines.map((line, index) => (
          <div key={`${line}-${index}`} className="field">
            <button
              type="button"
              aria-label={t("Remove activity")}
              onClick={() => commit(lines.filter((_, lineIndex) => lineIndex !== index))}
              className="grid h-8 w-8 place-items-center rounded-full text-[#9aa0b4]"
            >
              <Minus size={18} />
            </button>
            <span className="flex-1 truncate text-[15px] font-extrabold">{line}</span>
          </div>
        ))}
        <div className="field">
          <span className="text-white/70">{ICONS[category]}</span>
          <input
            aria-label="Activity name"
            value={draft}
            placeholder={t("e.g. Stock Market Club")}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && draft.trim().length >= 3) {
                event.preventDefault();
                commit([...lines, draft.trim()]);
                setDraft("");
              }
            }}
          />
          <button
            type="button"
            aria-label={t("Add activity")}
            disabled={draft.trim().length < 3}
            onClick={() => {
              if (draft.trim().length < 3) return;
              commit([...lines, draft.trim()]);
              setDraft("");
            }}
            className="grid h-8 w-8 place-items-center rounded-full text-white disabled:text-[#5c6278]"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </Screen>
  );
}

export { ActivityDetailScreen } from "./EvidenceScreens";

export function ImprovementScreen() {
 const {push,profile,update} = useOnboarding();
 const subjects = [
  {key:"english" as const, label:"English", icon:<BookOpen size={24}/>},
  {key:"math" as const, label:"Math", icon:<Calculator size={24}/>},
  {key:"science" as const, label:"Science", icon:<FlaskConical size={24}/>},
 ];
 return <Screen header="progress" bubble="Where would you like to grow?" footer={<ActionButton onClick={() => {update({improvementSet:true}); push({step:"finale"});}}>Let’s launch</ActionButton>}>
  <div className="course-layout">
   <p className="course-eyebrow">GROWTH</p>
   <h2 className="course-title">How confident do you feel?</h2>
   <p className="course-hint">Move each slider to tell us where you’re starting in English, Math, and Science.</p>
   {subjects.map(({key,label,icon}) => <div key={key} className="growth-subject">
    <div className="growth-subject-heading"><span className="growth-subject-icon">{icon}</span><h3>{label}</h3><output>{profile.improvement[key]}<span> / 100</span></output></div>
    <Range label={`${label} confidence`} min={0} max={100} value={profile.improvement[key]} onChange={value => update({improvement:{...profile.improvement,[key]:value},improvementSet:true})}/>
    <div className="growth-subject-scale"><span>Building confidence</span><span>Very confident</span></div>
   </div>)}

  </div>
 </Screen>;
}

export function FinaleScreen() {
 const {profile,update,push} = useOnboarding();
 const snapshot = useRef(profile);
 const saving = useRef<Promise<unknown> | null>(null);
 const [remaining,setRemaining] = useState(5);
 const [saved,setSaved] = useState(false);
 const [error,setError] = useState("");
 const [attempt,setAttempt] = useState(0);
 const [phase,setPhase] = useState<"countdown" | "rumble" | "launch">("countdown");
 const launching = phase === "launch";
 useEffect(() => {
  let active = true;
  const started = Date.now();
  const timer = window.setInterval(() => setRemaining(Math.max(0,5-Math.floor((Date.now()-started)/1000))),100);
  saving.current ??= Promise.all([saveHomeProfile({...snapshot.current,finished:true}),saveMetrics(snapshot.current)]);
  saving.current.then(() => {if(active) setSaved(true);}).catch(() => {if(active) setError("Your profile couldn’t be saved yet. Your answers are safe—try again.");});
  return () => {active=false;window.clearInterval(timer);};
 },[attempt]);
 useEffect(() => {
  if (remaining !== 0 || !saved || error) return;
  setPhase("rumble");
  const timer = window.setTimeout(() => setPhase("launch"),650);
  return () => window.clearTimeout(timer);
 },[remaining,saved,error]);
 useEffect(() => {
  if (!launching) return;
  const timer = window.setTimeout(() => {update({finished:true});push({step:"app"});},850);
  return () => window.clearTimeout(timer);
 },[launching,update,push]);
 return <main className={`questy-launch phase-${phase}`} aria-label="Questy blastoff">
  <div className="launch-stars" aria-hidden="true"/>
  <div className="launch-orbit"><div className="launch-rocket"><Questy size={210} bounce={false}/><span className="launch-exhaust" aria-hidden="true"/></div></div>
  <p className="course-eyebrow">STUDENTQUEST</p>
  <h1>{error ? "Let’s try that again" : launching ? "Blast off!" : phase === "rumble" ? "Ready for takeoff" : "Your next chapter starts in"}</h1>
  <div className="launch-count" key={remaining} aria-live="off">{remaining > 0 ? remaining : phase === "countdown" ? "…" : ""}</div>
  <p role="status">{error || (launching ? "Here we go!" : phase === "rumble" ? "Engines on." : remaining === 0 ? "Finishing up…" : "Get ready to launch.")}</p>
  {error && <ActionButton onClick={() => {saving.current=null;setError("");setSaved(false);setPhase("countdown");setRemaining(5);setAttempt(n=>n+1);}}>Try again</ActionButton>}
 </main>;
}
