import { useEffect, useRef, useState } from "react";
import { CollegeLogo } from "@/components/CollegeLogo";
import { ActionButton, EstimateNote } from "@/components/ui";
import {
  aidAwards,
  essayFeedbackScore,
  essayOutline,
  forYouSchools,
  locationLine,
  money,
  oddsCall,
  rankedMajors,
  satResearch,
  scheduleRows,
  type Award,
  type ToolId,
} from "@/lib/counseling";
import { listChanceColleges, lookupCatalogCollege, type CatalogCollege } from "@/lib/collegeSearch";
import { admissionChance } from "@/lib/admission";
import { satActBenchmark } from "@/lib/dreamSchools";
import { displayedScores, gradeName } from "@/lib/scoring";
import { useCollegeSearch } from "@/lib/useCollegeSearch";
import type { Profile } from "@/onboarding/types";
import { cn } from "@/lib/utils";

const navy = "rounded-[18px] border border-[#243056] bg-[rgb(14,22,52)]";

export function ToolBody({
  tool,
  profile,
  saved,
  seed,
  focus,
  onSave,
  onProfile,
}: {
  tool: ToolId;
  profile: Profile;
  saved: unknown;
  seed: [string, string] | null;
  focus?: string | null;
  onSave: (value: unknown) => void;
  onProfile: (patch: Partial<Profile>) => void;
}) {
  if (tool === "sat") return <SatTool profile={profile} saved={saved} onSave={onSave} />;
  if (tool === "compare") return <CompareTool profile={profile} saved={saved} seed={seed} onSave={onSave} />;
  if (tool === "aid") return <AidTool saved={saved} onSave={onSave} />;
  if (tool === "essays") return <EssayTool saved={saved} onSave={onSave} />;
  if (tool === "schedule") return <ScheduleTool profile={profile} saved={saved} onSave={onSave} />;
  if (tool === "plan") return <PlanTool profile={profile} saved={saved} onSave={onSave} onProfile={onProfile} />;
  if (tool === "major") return <MajorTool saved={saved} onSave={onSave} onProfile={onProfile} />;
  if (tool === "odds") return <OddsTool profile={profile} saved={saved} initial={focus} onSave={onSave} />;
  return <ForYouTool profile={profile} saved={saved} onSave={onSave} />;
}

function Choice({ prompt, options, onPick }: { prompt: string; options: string[]; onPick: (value: string) => void }) {
  return (
    <div>
      <p className="text-[16px] font-black">{prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {options.map((option) => (
          <button key={option} type="button" onClick={() => onPick(option)} className={cn(navy, "px-4 py-3 text-left text-[15px] font-bold")}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

function SatTool({ profile, saved, onSave }: { profile: Profile; saved: unknown; onSave: (value: unknown) => void }) {
  const prior = saved as { test: "SAT" | "ACT" | "Both"; schoolName: string } | null;
  const dream = profile.dreamSchoolRecords[0];
  const [step, setStep] = useState(prior ? 4 : 0);
  const [reading, setReading] = useState("");
  const [charts, setCharts] = useState("");
  const [test, setTest] = useState<"SAT" | "ACT" | "Both">(prior?.test ?? "SAT");
  const [schoolName, setSchoolName] = useState(prior?.schoolName || dream?.name || "");
  const [school, setSchool] = useState<CatalogCollege | null>(null);
  const [explored, setExplored] = useState(0);

  useEffect(() => {
    const name = prior?.schoolName || dream?.name;
    if (!name) return;
    const controller = new AbortController();
    void lookupCatalogCollege(name, controller.signal).then((row) => {
      if (!controller.signal.aborted) setSchool(row);
    }).catch(() => undefined);
    return () => controller.abort();
  }, [dream?.name, prior?.schoolName]);

  function finish(nextTest: "SAT" | "ACT" | "Both", name: string) {
    setTest(nextTest);
    setSchoolName(name);
    setStep(4);
    onSave({ test: nextTest, schoolName: name });
    void lookupCatalogCollege(name).then(setSchool).catch(() => setSchool(null));
  }

  function afterCharts(choice: string) {
    setCharts(choice);
    const mixed = (reading === "Reading" && choice === "Comfortable") || (reading === "Science" && choice === "Not really");
    if (mixed) {
      setStep(2);
      return;
    }
    const picked = reading === "Science" ? "ACT" : "SAT";
    setTest(picked);
    if (!dream?.name) setStep(3);
    else finish(picked, dream.name);
  }

  if (step === 4) {
    const using = test === "ACT" ? "ACT" : "SAT";
    const result = satResearch(profile, test, school, explored || (using === "ACT" ? 20 : 1000));
    const bounds = using === "ACT" ? { min: 1, max: 36, step: 1 } : { min: 400, max: 1600, step: 10 };
    const value = explored || result.yours || result.needed;
    const shown = satResearch(profile, test, school, value);
    const delta = shown.now != null && shown.next != null ? shown.next - shown.now : null;
    return (
      <div className="text-center">
        {shown.cleared ? <p className="text-[42px] font-black text-[#34d399]">Cleared</p> : <p className="text-[64px] font-black leading-none">{shown.yours == null ? shown.needed : shown.gap}</p>}
        <p className="mt-1 text-[16px] font-bold text-[#8ea0ff]">{shown.cleared ? shown.using : shown.yours == null ? `needed on the ${shown.using}` : `away from ${shown.needed}`}</p>
        <p className="mt-2 text-[14px] font-semibold text-white/70">{test === "Both" ? "SAT and ACT" : shown.using} · {shown.schoolName}</p>
        <div className={cn(navy, "mt-4 px-4 py-4 text-left")}>
          <div className="flex justify-between text-[14px] font-bold">
            <span>{shown.yours == null ? "No score yet" : `Your ${shown.yours}`}</span>
            <span className="text-[#8ea0ff]">Needs {shown.needed}</span>
          </div>
          <p className="mt-2 text-[12px] font-bold text-white/60">Strength {shown.strength}/100</p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className={cn("h-full rounded-full", shown.strength >= 100 ? "bg-[#34d399]" : "bg-[#2745c7]")} style={{ width: `${shown.strength}%` }} />
          </div>
          <p className="mt-4 text-[13px] font-bold text-white/70">Research a {shown.using} score</p>
          <input
            aria-label={`Research a ${shown.using} score`}
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={bounds.step}
            value={value}
            onChange={(event) => setExplored(Number(event.target.value))}
            className="mt-2 w-full"
          />
          <p className="text-[28px] font-black">{value} {shown.using}</p>
          {shown.now != null && shown.next != null && delta != null ? (
            <p className="text-[14px] font-semibold">Chance at {shown.schoolName}: {shown.now}% now, {shown.next}% at this score ({delta >= 0 ? "+" : ""}{delta}).</p>
          ) : null}
          {shown.now != null ? <EstimateNote className="mt-1" /> : null}
          <div className="mt-3 rounded-[16px] border border-[#2745c7]/40 bg-[#0a1028] px-3 py-3">
            <p className={cn("text-[32px] font-black", shown.lift > 0 ? "text-[#34d399]" : "text-white")}>{shown.lift > 0 ? `+${shown.lift.toFixed(1)}%` : "0%"}</p>
            <p className="text-[14px] font-semibold text-white/80">
              {shown.average
                ? shown.lift > 0
                  ? `above ${shown.schoolName}'s ${shown.average} average ${shown.using}`
                  : `at or below ${shown.schoolName}'s ${shown.average} average ${shown.using}`
                : `${shown.schoolName} has no published average ${shown.using}`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 0) return <Choice prompt="Reading or science?" options={["Reading", "Science"]} onPick={(value) => { setReading(value); setStep(1); }} />;
  if (step === 1) return <Choice prompt="Charts and science?" options={["Comfortable", "Not really"]} onPick={afterCharts} />;
  if (step === 2) {
    return (
      <Choice
        prompt="Which test?"
        options={["SAT", "ACT", "Both"]}
        onPick={(value) => {
          const picked = value as "SAT" | "ACT" | "Both";
          if (!dream?.name) setStep(3);
          else finish(picked, dream.name);
          setTest(picked);
        }}
      />
    );
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (schoolName.trim().length >= 2) finish(test, schoolName.trim());
      }}
    >
      <p className="text-[16px] font-black">Which school should this score be for?</p>
      <input aria-label="School name" value={schoolName} onChange={(event) => setSchoolName(event.target.value)} className={cn(navy, "mt-3 h-12 w-full bg-transparent px-4 font-bold outline-none")} />
      <div className="mt-3">
        <ActionButton enabled={schoolName.trim().length >= 2} type="submit">Done</ActionButton>
      </div>
    </form>
  );
}

function CompareTool({ profile, saved, seed, onSave }: { profile: Profile; saved: unknown; seed: [string, string] | null; onSave: (value: unknown) => void }) {
  const prior = saved as { left: string; right: string } | null;
  const seeded = Boolean(seed?.[0] && seed?.[1]);
  const [leftName, setLeftName] = useState(seeded ? "" : prior?.left || "");
  const [rightName, setRightName] = useState(seeded ? "" : prior?.right || "");
  const [left, setLeft] = useState<CatalogCollege | null>(null);
  const [right, setRight] = useState<CatalogCollege | null>(null);
  const [phase, setPhase] = useState<"left" | "right" | "done">(seeded ? "left" : prior ? "done" : "left");

  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  const savedOnce = useRef(false);
  useEffect(() => {
    if (phase !== "done" || !leftName || !rightName) return undefined;
    const controller = new AbortController();
    void Promise.all([lookupCatalogCollege(leftName, controller.signal), lookupCatalogCollege(rightName, controller.signal)]).then(([a, b]) => {
      if (controller.signal.aborted) return;
      setLeft(a);
      setRight(b);
      if (!savedOnce.current && (seeded || !prior)) {
        savedOnce.current = true;
        saveRef.current({ left: leftName, right: rightName });
      }
    }).catch(() => undefined);
    return () => controller.abort();
  }, [phase, leftName, rightName, seeded, prior]);

  if (phase !== "done") {
    return (
      <SchoolPicker
        key={phase}
        label={phase === "left" ? "Search for school 1" : "Search for school 2"}
        preset={seeded ? (phase === "left" ? seed?.[0] : seed?.[1]) : undefined}
        onPick={(name) => {
          if (phase === "left") {
            setLeftName(name);
            setPhase("right");
          } else {
            setRightName(name);
            setPhase("done");
          }
        }}
      />
    );
  }

  const overall = displayedScores(profile).overall;
  const rows: [string, string, string][] = [
    ["Your admit chance", chanceText(left, overall), chanceText(right, overall)],
    ["Acceptance rate", percent(left?.acceptancePercent), percent(right?.acceptancePercent)],
    ["Average SAT", num(left?.averageSat), num(right?.averageSat)],
    ["Average ACT", num(left?.averageAct), num(right?.averageAct)],
    ["Average GPA", left?.averageGpa ? left.averageGpa.toFixed(2) : "No data", right?.averageGpa ? right.averageGpa.toFixed(2) : "No data"],
    ["Tuition", left?.tuition == null ? "No data" : money(left.tuition), right?.tuition == null ? "No data" : money(right.tuition)],
    ["Enrollment", num(left?.enrollment), num(right?.enrollment)],
    ["Location", listed(locationLine(left ?? {})), listed(locationLine(right ?? {}))],
    ["Setting", left?.setting || "Not listed", right?.setting || "Not listed"],
    ["Type", left?.schoolType || "Not listed", right?.schoolType || "Not listed"],
  ];
  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {[left, right].map((school, index) => (
          <div key={school?.name || index} className={cn(navy, "px-3 py-3 text-center")}>
            {school?.domain ? <CollegeLogo domain={school.domain} className="mx-auto h-10 w-10 rounded-lg bg-white object-contain p-1" /> : null}
            <p className="mt-2 text-[14px] font-black">{school?.name || (index === 0 ? leftName : rightName)}</p>
            <p className="text-[12px] font-semibold text-white/60">{locationLine(school ?? {})}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {rows.map(([label, a, b]) => (
          <div key={label} className={cn(navy, "grid grid-cols-[1.2fr_1fr_1fr] items-center gap-2 px-3 py-2 text-[13px]")}>
            <span className="font-bold text-white/70">{label}</span>
            <span className="text-center font-black">{a}</span>
            <span className="text-center font-black">{b}</span>
          </div>
        ))}
      </div>
      <EstimateNote className="mt-3" />
    </div>
  );
}

function listed(value: string): string {
  return value && value !== "—" ? value : "Not listed";
}

function SchoolPicker({ label, preset, onPick }: { label: string; preset?: string; onPick: (name: string) => void }) {
  const [query, setQuery] = useState(preset ?? "");
  const { rows, settledQuery } = useCollegeSearch(query, 8);
  const chose = useRef(false);
  useEffect(() => {
    if (!preset || chose.current || settledQuery !== preset.trim() || !rows[0]) return;
    chose.current = true;
    onPick(rows[0].name);
  }, [onPick, preset, rows, settledQuery]);
  return (
    <div>
      <input aria-label={label} placeholder={label} value={query} onChange={(event) => setQuery(event.target.value)} className={cn(navy, "h-12 w-full bg-transparent px-4 font-bold outline-none")} />
      <div className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <button key={row.id} type="button" onClick={() => onPick(row.name)} className={cn(navy, "flex items-center gap-3 px-3 py-3 text-left")}>
            {row.domain ? <img src={`https://www.google.com/s2/favicons?domain=${row.domain}&sz=64`} alt="" className="h-8 w-8 rounded-md bg-white object-contain p-1" /> : <span className="h-8 w-8 rounded-md bg-white/10" />}
            <span>
              <span className="block text-[15px] font-black">{row.name}</span>
              <span className="block text-[12px] font-semibold text-white/60">{locationLine(row)}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AidTool({ saved, onSave }: { saved: unknown; onSave: (value: unknown) => void }) {
  const prior = saved as { firstGen: string; service: string; leadership: string } | null;
  const [answers, setAnswers] = useState(prior ?? { firstGen: "", service: "", leadership: "" });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Award | null>(null);
  const ready = Boolean(answers.firstGen && answers.service && answers.leadership);
  function choose(key: "firstGen" | "service" | "leadership", value: string) {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (next.firstGen && next.service && next.leadership) onSave(next);
  }
  if (open) {
    return (
      <div>
        <button type="button" onClick={() => setOpen(null)} className="text-[14px] font-black text-[#8ea0ff]">Back to awards</button>
        <h3 className="mt-3 text-[24px] font-black">{open.title}</h3>
        <p className="text-[40px] font-black text-[#8ea0ff]">{open.match}% match</p>
        <p className="font-bold">{open.amount}</p>
        <p className="text-[14px] font-semibold text-white/70">{open.pool}</p>
        <p className="text-[14px] font-semibold text-white/70">{open.days} days left to apply</p>
        {open.points.map((point) => <p key={point} className={cn(navy, "mt-2 px-3 py-3 text-[14px] font-semibold")}>{point}</p>)}
      </div>
    );
  }
  if (!ready) {
    return (
      <div className="flex flex-col gap-4">
        <h3 className="text-[18px] font-black">Three questions before the list</h3>
        <Choice prompt="Are you a first-generation college student?" options={["Yes", "No"]} onPick={(value) => choose("firstGen", value)} />
        <Choice prompt="How much community service have you done this year?" options={["Under 20 hours", "20–100 hours", "More than 100 hours"]} onPick={(value) => choose("service", value)} />
        <Choice prompt="Do you hold a leadership role?" options={["Yes", "No"]} onPick={(value) => choose("leadership", value)} />
      </div>
    );
  }
  const awards = aidAwards(answers, query);
  return (
    <div>
      <h3 className="text-[18px] font-black">Questy picked these</h3>
      <input aria-label="Research an award" placeholder="Research an award" value={query} onChange={(event) => setQuery(event.target.value)} className={cn(navy, "mt-3 h-11 w-full bg-transparent px-3 font-semibold outline-none")} />
      <div className="mt-3 flex flex-col gap-2">
        {awards.map((award) => (
          <button key={award.id} type="button" onClick={() => setOpen(award)} className={cn(navy, "px-3 py-3 text-left")}>
            <span className="block font-black">{award.title}</span>
            <span className="text-[12px] font-semibold text-white/60">{award.amount} · {award.match}% match</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function EssayTool({ saved, onSave }: { saved: unknown; onSave: (value: unknown) => void }) {
  const prior = saved as { mode: string; result: unknown } | null;
  const writing = prior?.mode === "Help writing" && prior.result && typeof prior.result === "object" ? prior.result as { hobbies?: string; activities?: string; family?: string; home?: string } : null;
  const scored = prior?.mode === "Feedback" && prior.result && typeof prior.result === "object" && "score" in (prior.result as object) ? prior.result as { score: number; tighten: string } : null;
  const [mode, setMode] = useState(prior?.mode ?? "");
  const [step, setStep] = useState(writing ? 4 : 0);
  const [hobbies, setHobbies] = useState(writing?.hobbies ?? "");
  const [activities, setActivities] = useState(writing?.activities ?? "");
  const [who, setWho] = useState(writing?.family ?? "");
  const [like, setLike] = useState("");
  const [home, setHome] = useState(writing?.home ?? "");
  const [topic, setTopic] = useState("");
  const [opening, setOpening] = useState("");
  const [middle, setMiddle] = useState("");
  const [ending, setEnding] = useState("");
  const [knows, setKnows] = useState(prior?.mode === "Learn" ? String(prior.result ?? "") : "");
  const [feedback, setFeedback] = useState(scored);

  if (!mode) {
    return <Choice prompt="Do you need help writing your college essay, or do you want feedback?" options={["Help writing", "Feedback", "Learn"]} onPick={setMode} />;
  }
  if (mode === "Learn") {
    if (!knows && !prior) return <Choice prompt="Do you already know what you want to write about?" options={["I know my topic", "I need ideas"]} onPick={(value) => { setKnows(value); onSave({ mode, result: value }); }} />;
    const known = (knows || String(prior?.result ?? "")).toLowerCase().includes("know");
    const examples = [
      ["The small repair", "A student writes about fixing a neighbor’s bike after missing a race, then staying to teach the younger rider how to check the brakes.", "It works because the action is specific, the stakes are personal, and the last paragraph shows growth instead of announcing it."],
      ["The ordinary room", "A student describes translating a doctor visit for a parent, including the exact form, the waiting-room clock, and the sentence they finally said out loud.", "It works because the voice is theirs, the details cannot be copied, and reflection comes from the scene."],
      ["The failed attempt", "A student writes about a robotics match they lost, the one wire they misread, and the notebook page where they redesigned the arm.", "It works because failure is concrete, the repair is visible, and the major interest shows up through the work."],
    ];
    return (
      <div>
        <h3 className="text-[22px] font-black">{known ? "Shape the topic you already have" : "Start from a moment you lived"}</h3>
        <p className="mt-2 text-[14px] font-semibold text-white/80">{known ? "A topic is only the door. The essay works when one scene shows what changed." : "You do not need a topic first. Pick a scene that only you could describe."}</p>
        {examples.map(([title, body, why]) => (
          <article key={title} className={cn(navy, "mt-3 px-3 py-3")}>
            <h4 className="font-black">{title}</h4>
            <p className="mt-1 text-[14px] font-semibold text-white/80">{body}</p>
            <p className="mt-1 text-[13px] font-semibold text-white/60">{why}</p>
          </article>
        ))}
      </div>
    );
  }
  if (mode === "Feedback") {
    if (feedback) return <FeedbackResult score={feedback.score} tighten={feedback.tighten} />;
    if (step === 0) {
      return (
        <TextStep prompt="What did you write the essay about?" value={topic} onChange={setTopic} onNext={() => setStep(1)} />
      );
    }
    const ready = opening.trim() && middle.trim() && ending.trim();
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const result = essayFeedbackScore(topic, opening, middle, ending);
          setFeedback(result);
          onSave({ mode, result });
        }}
      >
        <p className="text-[16px] font-black">Explain what happens in each paragraph.</p>
        <Field label="Opening paragraph" value={opening} onChange={setOpening} />
        <Field label="Middle paragraph" value={middle} onChange={setMiddle} />
        <Field label="Ending paragraph" value={ending} onChange={setEnding} />
        <div className="mt-3"><ActionButton enabled={Boolean(ready)} type="submit">Forward</ActionButton></div>
      </form>
    );
  }
  const writingSteps = [
    { prompt: "What are your hobbies?", value: hobbies, set: setHobbies },
    { prompt: "Which activities take up your week?", value: activities, set: setActivities },
  ];
  if (step < 2) {
    const current = writingSteps[step];
    return <TextStep prompt={current.prompt} value={current.value} onChange={current.set} onNext={() => setStep(step + 1)} />;
  }
  if (step === 2) {
    const ready = who.trim() && like.trim();
    return (
      <form onSubmit={(event) => { event.preventDefault(); if (ready) setStep(3); }}>
        <p className="text-[16px] font-black">Who is in your family, and what are they like?</p>
        <Field label="Who is in your family" value={who} onChange={setWho} />
        <Field label="What are they like" value={like} onChange={setLike} />
        <div className="mt-3"><ActionButton enabled={Boolean(ready)} type="submit">Forward</ActionButton></div>
      </form>
    );
  }
  if (step === 3) return <TextStep prompt="What is home life like?" value={home} onChange={setHome} onNext={() => { onSave({ mode, result: { hobbies, activities, family: `${who}. ${like}`, home } }); setStep(4); }} />;
  const outline = essayOutline(hobbies, activities, `${who}. ${like}`, home);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] font-black tracking-wide text-[#8ea0ff]">OUTLINE</p>
      <p><span className="font-black">Topic. </span>{outline.topic}</p>
      <p><span className="font-black">Opening scene. </span>{outline.opening}</p>
      <p><span className="font-black">People. </span>{outline.people}</p>
      <p><span className="font-black">Change. </span>{outline.change}</p>
      {outline.structure.map((line, index) => <p key={line} className="font-semibold">{index + 1}. {line.replace(/^\d+\.\s*/, "")}</p>)}
    </div>
  );
}

function FeedbackResult({ score, tighten }: { score: number; tighten: string }) {
  return (
    <div>
      <p className="text-[64px] font-black">{score}</p>
      <p className="text-[14px] font-bold text-white/70">out of 100</p>
      <p className="mt-3 text-[15px] font-semibold">{tighten}</p>
    </div>
  );
}

function TextStep({ prompt, value, onChange, onNext }: { prompt: string; value: string; onChange: (value: string) => void; onNext: () => void }) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (value.trim()) onNext(); }}>
      <p className="text-[16px] font-black">{prompt}</p>
      <textarea aria-label={prompt} value={value} onChange={(event) => onChange(event.target.value)} className={cn(navy, "mt-3 min-h-24 w-full bg-transparent px-3 py-3 font-semibold outline-none")} />
      <div className="mt-3"><ActionButton enabled={Boolean(value.trim())} type="submit">Forward</ActionButton></div>
    </form>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <input aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} className={cn(navy, "mt-3 h-12 w-full bg-transparent px-3 font-semibold outline-none")} />;
}

function ScheduleTool({ profile, saved, onSave }: { profile: Profile; saved: unknown; onSave: (value: unknown) => void }) {
  const classes = profile.classes.map((item) => item.name).filter(Boolean);
  const activities = profile.activityCards.map((item) => item.name).filter(Boolean);
  const prior = saved as { classes: string[]; activities: string[] } | null;
  const [classDraft, setClassDraft] = useState(["", "", ""]);
  const [activityDraft, setActivityDraft] = useState(["", "", ""]);
  const [phase, setPhase] = useState<"classes" | "activities" | "done">(classes.length || prior?.classes?.length ? (activities.length || prior?.activities?.length ? "done" : "activities") : "classes");
  const [research, setResearch] = useState("");
  const dream = profile.dreamSchoolRecords[0]?.name || profile.dreamSchool || "";
  const major = profile.major || "";
  const savedClasses = classes.length ? classes : prior?.classes ?? [];
  const savedActivities = activities.length ? activities : prior?.activities ?? [];
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  useEffect(() => {
    if (phase !== "done" || prior) return;
    saveRef.current({ classes: savedClasses, activities: savedActivities });
  }, []);

  if (phase === "classes") {
    const ready = classDraft.some((item) => item.trim());
    return (
      <form onSubmit={(event) => { event.preventDefault(); if (!ready) return; onSave({ classes: classDraft.map((item) => item.trim()).filter(Boolean), activities: savedActivities }); setPhase(savedActivities.length ? "done" : "activities"); }}>
        <p className="text-[16px] font-black">Which classes are on your schedule right now?</p>
        {classDraft.map((value, index) => <Field key={index} label={`Class ${index + 1}`} value={value} onChange={(next) => setClassDraft(classDraft.map((item, itemIndex) => itemIndex === index ? next : item))} />)}
        <div className="mt-3"><ActionButton enabled={ready} type="submit">Forward</ActionButton></div>
      </form>
    );
  }
  if (phase === "activities") {
    const ready = activityDraft.some((item) => item.trim());
    return (
      <form onSubmit={(event) => { event.preventDefault(); if (!ready) return; onSave({ classes: savedClasses, activities: activityDraft.map((item) => item.trim()).filter(Boolean) }); setPhase("done"); }}>
        <p className="text-[16px] font-black">Which activities do you already do?</p>
        {activityDraft.map((value, index) => <Field key={index} label={`Activity ${index + 1}`} value={value} onChange={(next) => setActivityDraft(activityDraft.map((item, itemIndex) => itemIndex === index ? next : item))} />)}
        <div className="mt-3"><ActionButton enabled={ready} type="submit">Forward</ActionButton></div>
      </form>
    );
  }
  const base = [
    ...savedClasses.map((name) => ({ name, kind: "Class" })),
    ...savedActivities.map((name) => ({ name, kind: "Activity" })),
  ];
  const rows = scheduleRows(base, major, dream);
  const extra = research.trim().length >= 2 ? scheduleRows([{ name: research.trim(), kind: "Research" }], major, dream) : [];
  const scored = [...rows, ...extra];
  const average = scored.length ? Math.round(scored.reduce((sum, row) => sum + row.score, 0) / scored.length) : 0;
  return (
    <div>
      <p className="text-[13px] font-black text-[#8ea0ff]">Schedule fit</p>
      <p className="text-[48px] font-black leading-none">{average}/100</p>
      <input aria-label="Research a class or activity" placeholder="Research a class or activity" value={research} onChange={(event) => setResearch(event.target.value)} className={cn(navy, "mt-3 h-11 w-full bg-transparent px-3 font-semibold outline-none")} />
      <div className="mt-3 flex flex-col gap-2">
        {scored.map((row) => (
          <div key={`${row.kind}-${row.name}`} className={cn(navy, "px-3 py-3")}>
            <p className="font-black">{row.score}/100 · {row.name}</p>
            <p className="text-[13px] font-semibold text-[#8ea0ff]">{row.impact}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlanTool({ profile, saved, onSave, onProfile }: { profile: Profile; saved: unknown; onSave: (value: unknown) => void; onProfile: (patch: Partial<Profile>) => void }) {
  const grade = gradeName(profile.grade);
  const dream = profile.dreamSchoolRecords[0];
  const prior = saved as { college: string } | null;
  const [college, setCollege] = useState(prior?.college || dream?.name || "");
  const [school, setSchool] = useState<CatalogCollege | null>(null);
  const [askingGrade, setAskingGrade] = useState(!grade);
  const [askingSchool, setAskingSchool] = useState(!dream && !prior?.college);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  useEffect(() => {
    if (!grade || askingSchool || prior) return;
    saveRef.current({ college: dream?.name || college });
  }, []);

  useEffect(() => {
    const name = dream?.name || prior?.college;
    if (!name) return;
    void lookupCatalogCollege(name).then(setSchool).catch(() => setSchool(null));
  }, [dream?.name, prior?.college]);

  if (askingGrade) {
    return <Choice prompt="What grade are you in?" options={["Freshman", "Sophomore", "Junior", "Senior"]} onPick={(value) => { onProfile({ grade: value }); setAskingGrade(false); }} />;
  }
  if (askingSchool && !dream) {
    return (
      <form onSubmit={(event) => { event.preventDefault(); if (college.trim().length < 2) return; onSave({ college: college.trim() }); setAskingSchool(false); void lookupCatalogCollege(college.trim()).then(setSchool); }}>
        <p className="text-[16px] font-black">Which college is this plan for?</p>
        <Field label="College" value={college} onChange={setCollege} />
        <div className="mt-3"><ActionButton enabled={college.trim().length >= 2} type="submit">Done</ActionButton></div>
      </form>
    );
  }
  const name = dream?.name || college;
  const overall = displayedScores(profile).overall;
  const chance = admissionChance(school?.acceptancePercent ?? dream?.acceptancePercent ?? null, overall);
  const target = dream?.averageSat
    ? dream
    : school?.averageSat
      ? { id: name, name, domain: school.domain, acceptancePercent: school.acceptancePercent, averageSat: school.averageSat }
      : dream;
  const benchmark = satActBenchmark(target);
  const higher = benchmark ? satResearch(profile, "SAT", school, benchmark.high).next : null;
  const activity = profile.activityCards.find((item) => item.name.trim())?.name || "one activity that shows a result";
  return (
    <div>
      <h3 className="text-[24px] font-black">{name || "Your path"}</h3>
      <p className="mt-2 text-[15px] font-semibold">Current model estimate: {chance == null ? "—" : `${chance}%`}</p>
      {chance != null ? <EstimateNote className="mt-1" /> : null}
      {higher != null && benchmark ? <p className="mt-1 text-[15px] font-semibold">At SAT {benchmark.high} or ACT {benchmark.act}, that chance becomes {higher}%.</p> : null}
      <p className={cn(navy, "mt-3 px-3 py-3 text-[14px] font-semibold")}>
        {grade || "This year"}: keep the grades that move admission, stay with {activity}, and aim {profile.major ? `the essay at ${profile.major}` : "one specific essay at the work you already do"}.
      </p>
    </div>
  );
}

function MajorTool({ saved, onSave, onProfile }: { saved: unknown; onSave: (value: unknown) => void; onProfile: (patch: Partial<Profile>) => void }) {
  const prior = saved as { answers: Record<string, string> } | null;
  const bank = [
    ["free", "What do you actually do in your free time?", ["Build things", "Run experiments", "Help people", "Make art", "Lead a project", "Work with numbers"]],
    ["subject", "Which school subject do you finish first?", ["Math", "Science", "English", "History", "Art", "Business"]],
    ["style", "How do you like to work?", ["Alone", "With a team", "Leading people"]],
    ["goal", "What should the work give you?", ["High pay", "Help others", "Create things", "Discover how things work"]],
    ["math", "Are you comfortable with math?", ["Yes", "No"]],
  ] as const;
  const [answers, setAnswers] = useState<Record<string, string>>(prior?.answers ?? {});
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const pending = bank.find((item) => !answers[item[0]]);
  if (pending) {
    return <Choice prompt={pending[1]} options={[...pending[2]]} onPick={(value) => { const next = { ...answers, [pending[0]]: value }; setAnswers(next); if (bank.every((item) => next[item[0]])) onSave({ answers: next }); }} />;
  }
  const rows = rankedMajors(answers, query);
  return (
    <div>
      <input aria-label="Search majors" placeholder="Search majors" value={query} onChange={(event) => setQuery(event.target.value)} className={cn(navy, "h-11 w-full bg-transparent px-3 font-semibold outline-none")} />
      <div className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <button key={row.title} type="button" onClick={() => setOpen(open === row.title ? null : row.title)} className={cn(navy, "px-3 py-3 text-left")}>
            <span className="font-black">{row.title}</span>
            {open === row.title ? (
              <span className="mt-2 block">
                <span className="block text-[14px] font-semibold">Your answers rank this major at {row.rank}.</span>
                <span className="mt-1 block text-[13px] font-semibold text-white/70">{row.jobs.join(" · ")}</span>
                <span className="mt-2 inline-block rounded-full bg-[#2745c7] px-3 py-1 text-[13px] font-black" onClick={(event) => { event.stopPropagation(); onProfile({ major: row.title }); onSave({ answers, major: row.title }); }}>Choose</span>
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  );
}

function OddsTool({ profile, saved, initial, onSave }: { profile: Profile; saved: unknown; initial?: string | null; onSave: (value: unknown) => void }) {
  const prior = saved as { name: string } | null;
  const [picked, setPicked] = useState(initial || prior?.name || "");
  const saveRef = useRef(onSave);
  saveRef.current = onSave;
  const applied = useRef("");
  useEffect(() => {
    if (!initial || applied.current === initial) return;
    applied.current = initial;
    setPicked(initial);
    saveRef.current({ name: initial });
  }, [initial]);
  const [school, setSchool] = useState<CatalogCollege | null>(null);
  useEffect(() => {
    if (!picked) return;
    const controller = new AbortController();
    void lookupCatalogCollege(picked, controller.signal).then((row) => { if (!controller.signal.aborted) setSchool(row); }).catch(() => undefined);
    return () => controller.abort();
  }, [picked]);
  if (!picked) return <SchoolPicker label="Search a college" onPick={(name) => { setPicked(name); onSave({ name }); }} />;
  const chance = admissionChance(school?.acceptancePercent ?? null, displayedScores(profile).overall);
  return (
    <div>
      <button type="button" onClick={() => setPicked("")} className="text-[13px] font-black text-[#8ea0ff]">Search a college</button>
      <div className="mt-4 text-center">
        {school?.domain ? <CollegeLogo domain={school.domain} className="mx-auto h-16 w-16 rounded-2xl bg-white object-contain p-2" /> : null}
        <p className="mt-3 text-[64px] font-black leading-none">{chance == null ? "—" : `${chance}%`}</p>
        <p className="mt-2 text-[20px] font-black">{school?.name || picked}</p>
        {chance != null ? <p className="mt-2 text-[15px] font-semibold">{oddsCall(chance)}</p> : null}
        {chance != null ? <EstimateNote className="mt-2" /> : null}
      </div>
    </div>
  );
}

function ForYouTool({ profile, saved, onSave }: { profile: Profile; saved: unknown; onSave: (value: unknown) => void }) {
  const prior = saved as { answers: Record<string, string> } | null;
  const bank = [
    ["subject", "What do you want to study?", ["Build things", "Science", "People", "Art", "Business", "Numbers"]],
    ["campus", "Where do you spend time outside school?", ["A city", "A neighborhood", "Somewhere quiet"]],
    ["size", "What size campus fits you?", ["Small", "Medium", "Large"]],
    ["cost", "How should cost factor in?", ["Keep it affordable", "I can stretch", "Cost is secondary"]],
    ["home", "Do you want to stay close to home?", ["Yes", "No"]],
    ["sector", "Public or private?", ["Public", "Private", "Either"]],
    ["weekend", "What do you want your weekends to feel like?", ["Sports", "Arts", "Research", "Social"]],
    ["weather", "What weather do you want?", ["Warm", "Cold", "Either"]],
    ["priority", "What matters most?", ["Major fit", "Admission chance", "Campus life"]],
    ["vibe", "What kind of campus energy do you want?", ["Ambitious", "Balanced", "Supportive"]],
  ] as const;
  const [answers, setAnswers] = useState<Record<string, string>>(prior?.answers ?? {});
  const [schools, setSchools] = useState<CatalogCollege[] | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const pending = bank.find((item) => !answers[item[0]]);
  const done = !pending;

  useEffect(() => {
    if (!done) return;
    const controller = new AbortController();
    setSchools(null);
    void listChanceColleges(controller.signal).then((rows) => { if (!controller.signal.aborted) setSchools(rows); }).catch(() => { if (!controller.signal.aborted) setSchools([]); });
    return () => controller.abort();
  }, [done]);

  if (pending) {
    return <Choice prompt={pending[1]} options={[...pending[2]]} onPick={(value) => { const next = { ...answers, [pending[0]]: value }; setAnswers(next); if (bank.every((item) => next[item[0]])) onSave({ answers: next }); }} />;
  }
  if (!schools) return <p className="text-[16px] font-bold">Looking for schools you can get into.</p>;
  const major = profile.major || answers.subject || "your major";
  const needle = query.trim().toLowerCase();
  const rows = forYouSchools(schools, answers, displayedScores(profile).overall, profile.state ?? "").filter((row) => !needle || row.school.name.toLowerCase().includes(needle) || locationLine(row.school).toLowerCase().includes(needle));
  return (
    <div>
      <h3 className="text-[18px] font-black">Questy picked these</h3>
      <input aria-label="Research a school" placeholder="Research a school" value={query} onChange={(event) => setQuery(event.target.value)} className={cn(navy, "mt-3 h-11 w-full bg-transparent px-3 font-semibold outline-none")} />
      <div className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <button key={row.school.name} type="button" onClick={() => setOpen(open === row.school.name ? null : row.school.name)} className={cn(navy, "flex items-center gap-3 px-3 py-3 text-left")}>
            {row.school.domain ? <img src={`https://www.google.com/s2/favicons?domain=${row.school.domain}&sz=64`} alt="" className="h-8 w-8 rounded-md bg-white object-contain p-1" /> : <span className="h-8 w-8 rounded-md bg-white/10" />}
            <span className="min-w-0 flex-1">
              <span className="block font-black">{row.school.name}</span>
              <span className="block text-[12px] font-semibold text-white/60">{locationLine(row.school)}</span>
              {open === row.school.name ? <span className="mt-1 block text-[13px] font-semibold">{row.chance}% chance. It matches {major} and the campus you described. Provisional estimate; not a validated admission probability.</span> : null}
            </span>
            <span className="font-black">{row.chance}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function chanceText(school: CatalogCollege | null, overall: number): string {
  const chance = admissionChance(school?.acceptancePercent ?? null, overall);
  return chance == null ? "—" : `${chance}%`;
}

function percent(value: number | null | undefined): string {
  return value == null ? "No data" : `${Math.round(value)}%`;
}

function num(value: number | null | undefined): string {
  return value == null ? "No data" : String(value);
}
