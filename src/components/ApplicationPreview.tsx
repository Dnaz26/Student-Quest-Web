import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Download, X } from "lucide-react";
import { useOnboarding } from "@/onboarding/store";
import { visibleActivities, visibleClasses } from "@/lib/update";
import type { Profile } from "@/onboarding/types";

function displayName(profile: Profile): string {
  return profile.name.trim() || [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
}

/** Share of the key application fields the student has filled in so far. */
export function applicationCompleteness(profile: Profile): number {
  const checks = [
    !!displayName(profile),
    !!profile.grade,
    !!profile.school.trim(),
    !!profile.dreamSchool,
    !!profile.major,
    !!(profile.sat.trim() || profile.act.trim()),
    visibleClasses(profile).length > 0,
    activityList(profile).length > 0,
    profile.recs.some((rec) => rec.trim()),
  ];
  return checks.filter(Boolean).length / checks.length;
}

function activityList(profile: Profile): { title: string; detail: string }[] {
  const rows = visibleActivities(profile).map((item) => ({
    title: item.title,
    detail: [item.role, item.year, item.impact].filter(Boolean).join(" · "),
  }));
  for (const [category, names] of Object.entries(profile.activities ?? {})) {
    for (const name of names ?? []) {
      if (name.trim() && !rows.some((row) => row.title.toLowerCase() === name.trim().toLowerCase())) {
        rows.push({ title: name.trim(), detail: category });
      }
    }
  }
  return rows;
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex gap-4 border-b border-black/[0.06] py-2 text-[13px] last:border-0">
      <span className="w-36 shrink-0 text-black/45">{label}</span>
      <span className="min-w-0 flex-1 font-medium text-black/85">{value || <span className="text-black/25">—</span>}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="mb-2 font-[var(--body)] text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#1f4fd8]" style={{ fontFamily: "var(--body)" }}>
        {title}
      </h3>
      {children}
    </section>
  );
}

const OPEN_EVENT = "sq-open-application";

type PaperLine = { key: string; label: string; value: string };

function paperLines(profile: Profile): PaperLine[] {
  const activities = activityList(profile);
  const classes = visibleClasses(profile);
  return [
    { key: "name", label: "Applicant", value: displayName(profile) },
    { key: "grade", label: "Grade", value: profile.grade ?? "" },
    { key: "school", label: "High school", value: profile.school },
    { key: "gender", label: "Gender", value: profile.gender ? profile.gender[0].toUpperCase() + profile.gender.slice(1) : "" },
    { key: "dream", label: "Dream school", value: profile.dreamSchool ?? "" },
    { key: "major", label: "Major", value: profile.major ?? "" },
    { key: "classes", label: "Courses", value: classes.length ? classes.map((item) => item.name).slice(0, 3).join(", ") + (classes.length > 3 ? ` +${classes.length - 3}` : "") : "" },
    { key: "tests", label: "Testing", value: [profile.sat && `SAT ${profile.sat}`, profile.act && `ACT ${profile.act}`].filter(Boolean).join(" · ") },
    { key: "activities", label: "Activities", value: activities.length ? activities.map((item) => item.title).slice(0, 2).join(", ") + (activities.length > 2 ? ` +${activities.length - 2}` : "") : "" },
  ];
}

/**
 * A live sheet of the application under Questy. When an answer changes, that
 * line is highlighted and "typed" in, so it reads like Questy is writing it.
 */
export function LivePaper() {
  const { profile } = useOnboarding();
  const lines = paperLines(profile);
  const signature = lines.map((line) => line.value).join("|");
  const previous = useRef<Record<string, string> | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [typed, setTyped] = useState(0);
  const done = applicationCompleteness(profile);

  useEffect(() => {
    const current = Object.fromEntries(lines.map((line) => [line.key, line.value]));
    const before = previous.current;
    previous.current = current;
    if (!before) return undefined;
    const changed = lines.find((line) => line.value && line.value !== before[line.key]);
    if (!changed) return undefined;
    setEditing(changed.key);
    setTyped(0);
    let count = 0;
    const typer = window.setInterval(() => {
      count += 1;
      setTyped(count);
      if (count >= changed.value.length) window.clearInterval(typer);
    }, 28);
    const clear = window.setTimeout(() => setEditing(null), 600 + changed.value.length * 28);
    return () => {
      window.clearInterval(typer);
      window.clearTimeout(clear);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      aria-label="Open your live application"
      className="live-paper tilt group w-full max-w-[400px] rounded-[14px] p-5 text-left"
    >
      <div className="flex items-center justify-between border-b border-[#1f4fd8]/25 pb-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#1f4fd8]">Common application · draft</p>
          <p className="mt-1 truncate text-[17px] font-bold leading-tight text-[#0b1530]" style={{ fontFamily: "var(--display)" }}>
            {displayName(profile) || "Your application"}
          </p>
        </div>
        <div className="relative grid h-11 w-11 shrink-0 place-items-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(31,79,216,.15)" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#1f4fd8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${(done * 97.4).toFixed(1)} 97.4`}
              className="transition-[stroke-dasharray] duration-700"
            />
          </svg>
          <span className="text-[10px] font-bold text-[#0b1530]">{Math.round(done * 100)}%</span>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5">
        {lines.map((line) => {
          const live = editing === line.key;
          return (
            <div key={line.key} className={cn("flex items-baseline gap-3 rounded-[6px] px-2 py-1 text-[11.5px] transition-colors duration-300", live && "bg-[#1f4fd8]/10")}>
              <dt className="w-[86px] shrink-0 text-[#0b1530]/45">{line.label}</dt>
              <dd className="min-w-0 flex-1 truncate font-medium text-[#0b1530]">
                {line.value ? (
                  <>
                    {live ? line.value.slice(0, typed) : line.value}
                    {live ? <span className="paper-caret" /> : null}
                  </>
                ) : (
                  <span className="inline-block h-[6px] w-[70%] rounded-full bg-[#0b1530]/[0.07] align-middle" />
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-3 flex items-center justify-between text-[10px] text-[#0b1530]/40">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1f4fd8]" />
          {editing ? "Questy is writing…" : "Questy keeps this up to date"}
        </span>
        <span className="opacity-0 transition-opacity group-hover:opacity-100">Open full PDF →</span>
      </p>
    </button>
  );
}

export function ApplicationPreview() {
  const { profile } = useOnboarding();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const done = applicationCompleteness(profile);
  const name = displayName(profile);
  const classes = visibleClasses(profile);
  const activities = activityList(profile);
  const recs = profile.recs.filter((rec) => rec.trim());

  // Briefly glow the thumbnail whenever the draft gains a new field.
  useEffect(() => {
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 900);
    return () => window.clearTimeout(timer);
  }, [done]);

  useEffect(() => {
    const openIt = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, openIt);
    return () => window.removeEventListener(OPEN_EVENT, openIt);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open your application draft"
        className="group flex items-center gap-3 rounded-[18px] p-1.5 pr-3 transition-transform hover:-translate-y-0.5"
      >
        <span
          className={`relative block h-[58px] w-[46px] overflow-hidden rounded-[6px] bg-[#fbfaf7] shadow-[0_10px_30px_-8px_rgba(0,0,0,.7)] transition-shadow duration-500 ${pulse ? "shadow-[0_0_0_3px_rgba(108,156,255,.8),0_10px_30px_-8px_rgba(47,107,255,.8)]" : ""}`}
        >
          <span className="absolute left-1.5 right-1.5 top-1.5 h-[3px] rounded bg-[#1f4fd8]" />
          <span className="absolute left-1.5 top-[9px] truncate text-[5px] font-bold leading-none text-black/80" style={{ right: 6 }}>
            {name || "Your name"}
          </span>
          {[16, 21, 26, 31, 36, 41, 46].map((top, line) => (
            <span
              key={top}
              className="absolute left-1.5 h-[2px] rounded bg-black/10"
              style={{ top, right: line % 3 === 2 ? 14 : 6, opacity: line / 7 < done ? 1 : 0.35 }}
            />
          ))}
          <span className="absolute bottom-0 left-0 right-0 bg-[#1f4fd8] py-[1px] text-center text-[5px] font-bold text-white">PDF</span>
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[12px] font-semibold text-[var(--ink)]">Your application</span>
          <span className="block text-[11px] text-[var(--ink-3)]">{Math.round(done * 100)}% drafted · view</span>
        </span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-10 backdrop-blur-md" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Application draft">
          <div className="w-full max-w-[680px]" onClick={(event) => event.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between text-[var(--ink)]">
              <p className="text-[13px] text-[var(--ink-2)]">
                Live draft · updates as you answer · <span className="kbd">esc</span> to close
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => window.print()} className="glass flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-medium">
                  <Download size={15} /> Save PDF
                </button>
                <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="glass grid h-10 w-10 place-items-center rounded-full">
                  <X size={16} />
                </button>
              </div>
            </div>

            <article className="print-doc screen-in rounded-[10px] bg-[#fbfaf7] px-8 py-10 text-black shadow-[0_40px_120px_-30px_rgba(0,0,0,.8)] sm:px-12">
              <header className="flex items-start justify-between border-b-2 border-[#1f4fd8] pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40" style={{ fontFamily: "var(--body)" }}>
                    StudentQuest · Application draft
                  </p>
                  <h2 className="mt-2 text-[34px] leading-none text-black">{name || "Your name"}</h2>
                  <p className="mt-2 text-[13px] text-black/55">
                    {[profile.username && `@${profile.username}`, profile.grade, profile.school, profile.state].filter(Boolean).join(" · ") || "Details appear here as you answer"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[28px] font-bold leading-none text-[#1f4fd8]" style={{ fontFamily: "var(--display)" }}>{Math.round(done * 100)}%</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-black/40">complete</p>
                </div>
              </header>

              <Section title="Profile">
                <Row label="Grade" value={profile.grade} />
                <Row label="High school" value={profile.school} />
                <Row label="Location" value={[profile.schoolLocation, profile.state].filter(Boolean).join(", ")} />
                <Row label="Gender" value={profile.gender} />
                <Row label="First-generation" value={profile.firstGen == null ? "" : profile.firstGen ? "Yes" : "No"} />
              </Section>

              <Section title="Goals">
                <Row label="Dream school" value={profile.dreamSchool} />
                <Row label="Intended major" value={profile.major} />
              </Section>

              <Section title="Academics">
                <Row label="GPA (unweighted)" value={profile.gpaUnweighted} />
                <Row label="GPA (weighted)" value={profile.gpaWeighted} />
                <Row label="SAT" value={profile.sat} />
                <Row label="ACT" value={profile.act} />
                <Row label="Class rank" value={profile.classRank} />
                {classes.length ? (
                  <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {classes.map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-[6px] bg-black/[0.035] px-3 py-2 text-[12.5px]">
                        <span className="truncate font-medium">{item.name}</span>
                        <span className="ml-2 shrink-0 text-black/45">{[item.rigor !== "Regular" && item.rigor, item.grade].filter(Boolean).join(" · ")}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </Section>

              <Section title="Extracurriculars">
                {activities.length ? (
                  <ol className="space-y-2.5">
                    {activities.map((item, index) => (
                      <li key={`${item.title}-${index}`} className="flex gap-3 text-[13px]">
                        <span className="w-5 shrink-0 text-black/30">{index + 1}.</span>
                        <span>
                          <span className="font-semibold text-black/85">{item.title}</span>
                          {item.detail ? <span className="block text-black/50">{item.detail}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-[13px] text-black/30">Your activities will be listed here.</p>
                )}
              </Section>

              <Section title="Recommenders">
                {recs.length ? <p className="text-[13px] text-black/80">{recs.join(", ")}</p> : <p className="text-[13px] text-black/30">Add recommenders to see them here.</p>}
              </Section>

              <p className="mt-10 border-t border-black/10 pt-4 text-[10.5px] text-black/35">Draft generated by Questy from your onboarding answers. Not submitted to any college.</p>
            </article>
          </div>
        </div>
      ) : null}
    </>
  );
}
