import { QuestyPose } from "@/components/QuestyPose";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Plus, Search, Trash2, X } from "lucide-react";
import { CollegeLogo } from "@/components/CollegeLogo";
import { EstimateNote } from "@/components/ui";
import { applicantProfile, applicantsFor, type Applicant } from "@/lib/applicants";
import type { CollegeSuggestion } from "@/lib/collegeSearch";
import { lookupCatalogCollege } from "@/lib/collegeSearch";
import { chanceColor, DREAM_SCHOOL_LIMIT, saveDreamSchools, schoolChance } from "@/lib/dreamSchools";
import { useCollegeSearch } from "@/lib/useCollegeSearch";
import { displayedScores } from "@/lib/scoring";
import { useOnboarding } from "@/onboarding/store";
import type { DreamSchoolRecord, Profile } from "@/onboarding/types";
import { cn } from "@/lib/utils";

type DreamView = { name: "list" } | { name: "search" } | { name: "board" } | { name: "profile"; studentId: string; from: "list" | "board" };

const NOTES = [
  ["Explore your fit.", "Questy shows a provisional estimate to help you build your school list."],
  ["Set your test target.", "The SAT or ACT goal comes from the school you pick."],
  ["Know what to improve.", "The plan, essays, and aid get aimed at this school."],
];

export function DreamSchoolsTab({ onSheet }: { onSheet: (open: boolean) => void }) {
  const { profile, update } = useOnboarding();
  const [view, setView] = useState<DreamView>({ name: "list" });
  const [removeOpen, setRemoveOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pickerQuery, setPickerQuery] = useState("");
  const schools = savedSchools(profile);
  const selected = schools.find((school) => school.id === profile.selectedDreamSchoolId) ?? schools[0] ?? null;
  useEffect(() => {
    if (profile.earlyDecisionSchoolId && !schools.some((school) => school.id === profile.earlyDecisionSchoolId)) {
      update({ earlyDecisionSchoolId: "" });
    }
  }, [profile.earlyDecisionSchoolId, schools, update]);
  const overall = displayedScores(profile).overall;
  const inline = useCollegeSearch(view.name === "list" && schools.length === 0 ? query : "", 40);
  const picker = useCollegeSearch(view.name === "search" ? pickerQuery : "", 40);

  useEffect(() => {
    onSheet(view.name !== "list");
  }, [onSheet, view.name]);

  function commit(next: DreamSchoolRecord[], selectedId: string | null, extra: Partial<Profile> = {}) {
    const patch = {
      dreamSchoolRecords: next,
      dreamSchools: next.map((school) => school.name),
      dreamSchool: next[0]?.name ?? null,
      selectedDreamSchoolId: selectedId,
      ...extra,
    };
    update(patch);
    void saveDreamSchools({ ...profile, ...patch }).catch(() => undefined);
  }

  async function addSchool(suggestion: CollegeSuggestion) {
    if (schools.length >= DREAM_SCHOOL_LIMIT) return;
    if (schools.some((school) => school.id === suggestion.id || school.name === suggestion.name)) return;
    let domain = suggestion.domain;
    let acceptancePercent: number | null = null;
    let averageSat: number | null = null;
    try {
      const catalog = await lookupCatalogCollege(suggestion.name);
      if (catalog) {
        domain = catalog.domain ?? domain;
        acceptancePercent = catalog.acceptancePercent;
        averageSat = catalog.averageSat;
      }
    } catch {
      domain = suggestion.domain;
    }
    const id = suggestion.id || suggestion.name;
    const next = [...schools, { id, name: suggestion.name, domain, acceptancePercent, averageSat }];
    commit(next, id);
    setQuery("");
    setPickerQuery("");
    setView({ name: "list" });
  }

  function selectSchool(id: string) {
    if (id === profile.selectedDreamSchoolId) return;
    update({ selectedDreamSchoolId: id });
    void saveDreamSchools({ ...profile, selectedDreamSchoolId: id }).catch(() => undefined);
  }

  function removeSchool(id: string) {
    const index = schools.findIndex((school) => school.id === id);
    const next = schools.filter((school) => school.id !== id);
    const selectedGone = profile.selectedDreamSchoolId === id || !next.some((school) => school.id === profile.selectedDreamSchoolId);
    const selectedId = selectedGone ? (next[index]?.id ?? next[index - 1]?.id ?? null) : profile.selectedDreamSchoolId;
    const extra = profile.earlyDecisionSchoolId === id ? { earlyDecisionSchoolId: "" } : {};
    commit(next, selectedId, extra);
    if (next.length === 0) setRemoveOpen(false);
  }

  const pickerRows = picker.rows.filter((row) => !schools.some((school) => school.id === row.id || school.name === row.name));
  const inlineRows = inline.rows.filter((row) => !schools.some((school) => school.name === row.name));
  const inlineEmpty = query.trim().length > 0 && inline.settledQuery === query.trim() && inlineRows.length === 0;

  return (
    <div>
      {view.name === "list" ? (
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h1 className="text-[34px] font-black tracking-[-0.03em]">My Dream Schools</h1>
            <QuestyPose pose="dream" className="ml-auto" />
            <button type="button" aria-label="Remove a dream school" onClick={() => setRemoveOpen(true)} className="grid h-11 w-11 place-items-center">
              <Trash2 size={22} />
            </button>
          </div>
          {schools.length === 0 ? (
            <EmptyState
              query={query}
              onQuery={setQuery}
              onOpenSearch={() => {
                setPickerQuery("");
                setView({ name: "search" });
              }}
              rows={inlineRows}
              showMiss={inlineEmpty}
              onAdd={(school) => void addSchool(school)}
            />
          ) : selected ? (
            <>
              <Carousel
                schools={schools}
                selectedId={selected.id}
                earlyId={profile.applyingEarlyDecision ? profile.earlyDecisionSchoolId : ""}
                overall={overall}
                onSelect={selectSchool}
                onAdd={() => {
                  setPickerQuery("");
                  setView({ name: "search" });
                }}
                onRemove={removeSchool}
              />
              <EarlyDecision
                schools={schools}
                on={profile.applyingEarlyDecision}
                schoolId={profile.earlyDecisionSchoolId}
                onToggle={(on) => {
                  const patch = { applyingEarlyDecision: on, earlyDecisionSchoolId: on ? profile.earlyDecisionSchoolId : "" };
                  update(patch);
                  void saveDreamSchools({ ...profile, ...patch }).catch(() => undefined);
                }}
                onPick={(id) => {
                  const patch = { earlyDecisionSchoolId: id };
                  update(patch);
                  void saveDreamSchools({ ...profile, ...patch }).catch(() => undefined);
                }}
              />
              <Applicants
                school={selected}
                overall={overall}
                profile={profile}
                onOpen={(studentId) => {
                  setCompareOpen(false);
                  setView({ name: "profile", studentId, from: "list" });
                }}
                onViewAll={() => setView({ name: "board" })}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {view.name === "search" ? (
        <Picker
          query={pickerQuery}
          onQuery={setPickerQuery}
          rows={pickerRows}
          full={schools.length >= DREAM_SCHOOL_LIMIT}
          settled={picker.settledQuery === pickerQuery.trim() && pickerQuery.trim().length > 0}
          onBack={() => setView({ name: "list" })}
          onAdd={(school) => void addSchool(school)}
        />
      ) : null}

      {view.name === "board" && selected ? (
        <Leaderboard
          schools={schools}
          selected={selected}
          overall={overall}
          profile={profile}
          onSelect={selectSchool}
          onOpen={(studentId) => {
            setCompareOpen(false);
            setView({ name: "profile", studentId, from: "board" });
          }}
          onBack={() => setView({ name: "list" })}
        />
      ) : null}

      {view.name === "profile" && selected ? (
        <ProfileScreen
          school={selected}
          studentId={view.studentId}
          onBack={() => setView(view.from === "board" ? { name: "board" } : { name: "list" })}
          onCompare={() => setCompareOpen(true)}
        />
      ) : null}

      {removeOpen ? (
        <RemoveCard schools={schools} onRemove={removeSchool} onClose={() => setRemoveOpen(false)} />
      ) : null}

      {compareOpen && view.name === "profile" && selected ? (
        <CompareCard
          school={selected}
          studentId={view.studentId}
          profile={profile}
          overall={overall}
          onClose={() => setCompareOpen(false)}
        />
      ) : null}
    </div>
  );
}

function savedSchools(profile: Profile): DreamSchoolRecord[] {
  if (profile.dreamSchoolRecords.length) return profile.dreamSchoolRecords.slice(0, DREAM_SCHOOL_LIMIT);
  return profile.dreamSchools
    .filter((name) => name.trim() && name !== "Undecided")
    .slice(0, DREAM_SCHOOL_LIMIT)
    .map((name) => ({ id: name, name, domain: null, acceptancePercent: null, averageSat: null }));
}

function EmptyState({
  query,
  onQuery,
  onOpenSearch,
  rows,
  showMiss,
  onAdd,
}: {
  query: string;
  onQuery: (value: string) => void;
  onOpenSearch: () => void;
  rows: CollegeSuggestion[];
  showMiss: boolean;
  onAdd: (school: CollegeSuggestion) => void;
}) {
  const searching = query.trim().length > 0;
  return (
    <div className="flex flex-col gap-4">
      {searching ? null : (
        <button type="button" onClick={onOpenSearch} className="mx-auto grid h-56 w-full max-w-[272px] place-items-center rounded-[30px] border border-[#2a3568] bg-[rgb(14,22,52)] text-center">
          <span>
            <Plus className="mx-auto" size={42} />
            <span className="mt-3 block text-[16px] font-semibold">add your first school</span>
          </span>
        </button>
      )}
      <label className="flex h-14 items-center gap-3 rounded-[18px] border border-[#2745c7]/30 bg-[rgb(14,22,52)] px-4">
        <Search size={18} className="text-[#8296b9]" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search any college…"
          className="h-full w-full bg-transparent font-bold outline-none placeholder:text-[#8296b9]"
        />
      </label>
      {showMiss ? <p className="text-[14px] font-semibold text-white/70">No college matches that search.</p> : null}
      {rows.map((school) => (
        <button key={school.id} type="button" onClick={() => onAdd(school)} className="flex items-center gap-3 rounded-2xl border border-[#2745c7]/30 bg-[rgb(14,22,52)] px-4 py-3.5 text-left">
          <span className="flex-1 text-[15px] font-extrabold">{school.name}</span>
          <Plus className="text-[#2745c7]" size={22} />
        </button>
      ))}
      {searching
        ? null
        : NOTES.map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-[#2745c7]/30 bg-[rgb(14,22,52)] px-4 py-3.5">
              <p className="text-[15px] font-extrabold">{title}</p>
              <p className="mt-1 text-[13px] font-semibold text-white/70">{body}</p>
            </div>
          ))}
    </div>
  );
}

function Carousel({
  schools,
  selectedId,
  earlyId,
  overall,
  onSelect,
  onAdd,
  onRemove,
}: {
  schools: DreamSchoolRecord[];
  selectedId: string;
  earlyId: string;
  overall: number;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const fromScroll = useRef(false);
  const programmatic = useRef(false);
  const holdTimer = useRef<number | null>(null);
  const removeTimer = useRef<number | null>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [armedId, setArmedId] = useState<string | null>(null);

  useEffect(() => {
    if (fromScroll.current) {
      fromScroll.current = false;
      return undefined;
    }
    programmatic.current = true;
    const card = scroller.current?.querySelector<HTMLElement>(`[data-school="${CSS.escape(selectedId)}"]`);
    card?.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" });
    const root = scroller.current;
    const release = () => {
      programmatic.current = false;
    };
    root?.addEventListener("scrollend", release, { once: true });
    const timer = window.setTimeout(release, 80);
    return () => {
      window.clearTimeout(timer);
      root?.removeEventListener("scrollend", release);
    };
  }, [selectedId]);

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (removeTimer.current) window.clearTimeout(removeTimer.current);
    };
  }, []);

  function cancelHold() {
    origin.current = null;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  }

  function startHold(id: string, event: PointerEvent<HTMLButtonElement>) {
    if (id !== selectedId) return;
    cancelHold();
    origin.current = { x: event.clientX, y: event.clientY };
    holdTimer.current = window.setTimeout(() => {
      setArmedId(id);
      removeTimer.current = window.setTimeout(() => {
        setArmedId(null);
        onRemove(id);
      }, 480);
    }, 2000);
  }

  function onScroll() {
    if (programmatic.current) return;
    const root = scroller.current;
    if (!root) return;
    const center = root.getBoundingClientRect().left + root.clientWidth / 2;
    let bestId = "";
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const child of root.querySelectorAll<HTMLElement>("[data-school]")) {
      const box = child.getBoundingClientRect();
      const distance = Math.abs(box.left + box.width / 2 - center);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestId = child.dataset.school ?? "";
      }
    }
    if (!bestId || bestId === "add" || bestId === selectedId) return;
    fromScroll.current = true;
    onSelect(bestId);
  }

  return (
    <div>
      <div ref={scroller} onScroll={onScroll} className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[8%] pb-2 [scrollbar-width:none]">
        {schools.map((school) => {
          const active = school.id === selectedId;
          const chance = schoolChance(school.acceptancePercent, overall);
          return (
            <button
              key={school.id}
              type="button"
              data-school={school.id}
              aria-label={`${school.name}, ${chance == null ? "unknown" : `${chance} percent`} admission chance${active ? ", selected" : ""}`}
              onClick={() => onSelect(school.id)}
              onPointerDown={(event) => startHold(school.id, event)}
              onPointerUp={cancelHold}
              onPointerCancel={cancelHold}
              onPointerMove={(event) => {
                if (!origin.current) return;
                const dx = event.clientX - origin.current.x;
                const dy = event.clientY - origin.current.y;
                if (dx * dx + dy * dy > 196) cancelHold();
              }}
              onContextMenu={(event) => event.preventDefault()}
              className={cn(
                "grid h-56 w-[272px] shrink-0 snap-center place-items-center rounded-[30px] border border-[#2a3568] bg-[rgb(14,22,52)] transition duration-300",
                active ? "scale-100 opacity-100" : "scale-[0.78] opacity-50",
                armedId === school.id && "border-transparent bg-[#e12e38]",
              )}
            >
              {armedId === school.id ? (
                <Trash2 size={36} />
              ) : (
                <span className="flex h-full flex-col items-center justify-between py-5">
                  <SchoolMark school={school} large={active} />
                  <span className="flex flex-col items-center">
                    <span className={cn("text-[30px] font-black", chance == null ? "text-white" : chanceColor(chance))}>{chance == null ? "—" : `${chance}%`}</span>
                    {chance != null ? <EstimateNote className="mt-1 max-w-[180px] text-center text-[10px]" /> : null}
                    {earlyId === school.id ? <span className="mt-1 rounded-full bg-[#2745c7] px-2 py-0.5 text-[11px] font-black">ED</span> : null}
                  </span>
                </span>
              )}
            </button>
          );
        })}
        {schools.length < DREAM_SCHOOL_LIMIT ? (
          <button type="button" data-school="add" aria-label="Add school" onClick={onAdd} className="grid h-56 w-[272px] shrink-0 snap-center place-items-center rounded-[30px] border border-dashed border-[#8ea0ff]/50 bg-[rgb(14,22,52)]/80">
            <Plus className="text-[#2745c7]" size={38} />
          </button>
        ) : null}
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {schools.map((school) => (
          <button
            key={school.id}
            type="button"
            aria-label={school.name}
            onClick={() => onSelect(school.id)}
            className={cn("h-1.5 w-1.5 rounded-full", school.id === selectedId ? "scale-125 bg-[#2745c7]" : "bg-white/25")}
          />
        ))}
      </div>
    </div>
  );
}

function EarlyDecision({
  schools,
  on,
  schoolId,
  onToggle,
  onPick,
}: {
  schools: DreamSchoolRecord[];
  on: boolean;
  schoolId: string;
  onToggle: (on: boolean) => void;
  onPick: (id: string) => void;
}) {
  const picked = schools.find((school) => school.id === schoolId) ?? null;
  return (
    <section className="mt-8 rounded-[24px] border border-[#2a3568] bg-[rgb(14,22,52)] p-4">
      <h2 className="text-[18px] font-black">Early Decision</h2>
      <label className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[15px] font-extrabold">Are you applying Early Decision?</span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Are you applying Early Decision?"
          onClick={() => onToggle(!on)}
          className={cn("relative h-7 w-12 rounded-full transition", on ? "bg-[#2745c7]" : "bg-white/20")}
        >
          <span className={cn("absolute top-0.5 h-6 w-6 rounded-full bg-white transition", on ? "left-5" : "left-0.5")} />
        </button>
      </label>
      <AnimatePresence initial={false}>
        {on ? (
          <motion.div
            key="early-decision"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 322, damping: 28.7 }}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-col gap-2">
              {schools.map((school) => {
                const selected = school.id === schoolId;
                return (
                  <button key={school.id} type="button" onClick={() => onPick(school.id)} className="flex items-center gap-3 rounded-[18px] bg-white/5 px-3 py-3 text-left">
                    <span className={cn("grid h-6 w-6 place-items-center rounded-full border", selected ? "border-[#2745c7] bg-[#2745c7]" : "border-white/40")}>
                      {selected ? <Check size={14} /> : null}
                    </span>
                    <span className="flex-1 font-extrabold">{school.name}</span>
                    {selected ? <span className="rounded-full bg-[#2745c7] px-2 py-0.5 text-[11px] font-black">ED</span> : null}
                  </button>
                );
              })}
            </div>
            {picked ? <p className="mt-3 text-[14px] font-semibold text-[#c9d0ea]">Early Decision is binding — if accepted, you commit to attending. Admission is not guaranteed.</p> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function Applicants({
  school,
  overall,
  profile,
  onOpen,
  onViewAll,
}: {
  school: DreamSchoolRecord;
  overall: number;
  profile: Profile;
  onOpen: (studentId: string) => void;
  onViewAll: () => void;
}) {
  const applicants = applicantsFor(school.id);
  const chance = schoolChance(school.acceptancePercent, overall);
  const profiles = applicants.map((applicant) => applicantProfile(applicant, school.id).overall);
  const mean = profiles.reduce((sum, value) => sum + value, 0) / profiles.length;
  const variance = profiles.reduce((sum, value) => sum + (value - mean) ** 2, 0) / profiles.length;
  const deviation = Math.sqrt(variance);
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-black">Sample profiles</h2>
        <button type="button" onClick={onViewAll} className="text-[14px] font-extrabold text-[#2745c7]">
          View All
        </button>
      </div>
      <div className="flex flex-col gap-2.5">
        {applicants.slice(0, 3).map((applicant) => (
          <ApplicantRow key={applicant.id} applicant={applicant} onOpen={() => onOpen(applicant.id)} />
        ))}
        <YouRow chance={chance} profile={profile} />
      </div>
      <p className="mt-3 text-[13px] font-semibold text-white/60">Estimates. Benchmarks are the mean {mean.toFixed(0)} ± {deviation.toFixed(0)} of estimated OVR.</p>
      {chance != null ? <EstimateNote className="mt-1" /> : null}
    </section>
  );
}

function ApplicantRow({ applicant, onOpen }: { applicant: Applicant; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex items-center gap-3 rounded-[22px] border border-[#8ea0ff]/40 bg-[rgb(14,22,52)] px-4 py-3.5 text-left">
      <span className="w-8 text-center text-[18px] font-black text-[#f5c45c]">{applicant.rank}</span>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#182044] text-[13px] font-black">{applicant.initials}</span>
      <span className="flex-1 text-[16px] font-extrabold">{applicant.name}</span>
      <span className={cn("text-[16px] font-black", chanceColor(applicant.matchPercent))}>{applicant.matchPercent}%</span>
    </button>
  );
}

function YouRow({ chance, profile }: { chance: number | null; profile: Profile }) {
  const name = profile.name.trim();
  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-[#2745c7] bg-[rgb(14,22,52)] px-4 py-3.5">
      <span className="w-8 text-center text-[16px] font-black">—</span>
      <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-[#182044] text-[13px] font-black">
        {profile.photo ? <img src={profile.photo} alt="" className="h-full w-full object-cover" /> : initials(name)}
      </span>
      <span className="flex-1 text-[16px] font-extrabold">You</span>
      <span className={cn("text-[16px] font-black", chance == null ? "text-white" : chanceColor(chance))}>{chance == null ? "—" : `${chance}%`}</span>
    </div>
  );
}

function Picker({
  query,
  onQuery,
  rows,
  full,
  settled,
  onBack,
  onAdd,
}: {
  query: string;
  onQuery: (value: string) => void;
  rows: CollegeSuggestion[];
  full: boolean;
  settled: boolean;
  onBack: () => void;
  onAdd: (school: CollegeSuggestion) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title="Dream Schools" onBack={onBack} />
      <label className="flex h-14 items-center gap-3 rounded-[22px] border border-white/10 bg-[rgb(14,22,52)] px-4">
        <Search size={18} className="text-[#8296b9]" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search colleges…"
          className="h-full w-full bg-transparent font-bold outline-none placeholder:text-[#8296b9]"
        />
      </label>
      {full ? <p className="text-[15px] font-semibold text-white/75">You already have 10 dream schools. Remove one from your list to add another.</p> : null}
      {settled && rows.length === 0 && !full ? <p className="text-[14px] font-semibold text-white/70">No college matches that search.</p> : null}
      {rows.map((school) => (
        <button
          key={school.id}
          type="button"
          disabled={full}
          onClick={() => onAdd(school)}
          className={cn("flex items-center gap-3 rounded-[22px] border border-white/10 bg-[rgb(14,22,52)] px-4 py-3.5 text-left", full && "opacity-45")}
        >
          <SchoolMark school={{ id: school.id, name: school.name, domain: school.domain, acceptancePercent: null, averageSat: null }} />
          <span className="flex-1 text-[16px] font-extrabold">{school.name}</span>
          <Plus className="text-[#2745c7]" size={22} />
        </button>
      ))}
    </div>
  );
}

function Leaderboard({
  schools,
  selected,
  overall,
  profile,
  onSelect,
  onOpen,
  onBack,
}: {
  schools: DreamSchoolRecord[];
  selected: DreamSchoolRecord;
  overall: number;
  profile: Profile;
  onSelect: (id: string) => void;
  onOpen: (studentId: string) => void;
  onBack: () => void;
}) {
  const applicants = applicantsFor(selected.id);
  const chance = schoolChance(selected.acceptancePercent, overall);
  const profiles = applicants.map((applicant) => applicantProfile(applicant, selected.id).overall);
  const mean = profiles.reduce((sum, value) => sum + value, 0) / profiles.length;
  const deviation = Math.sqrt(profiles.reduce((sum, value) => sum + (value - mean) ** 2, 0) / profiles.length);
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader title="Sample profiles" onBack={onBack} />
      <div className="flex flex-col items-center gap-3">
        <SchoolMark school={selected} large />
        <p className="text-center text-[18px] font-black">{selected.name}</p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {schools.map((school) => (
          <button
            key={school.id}
            type="button"
            onClick={() => onSelect(school.id)}
            className={cn("shrink-0 rounded-full px-4 py-2 text-[13px] font-extrabold", school.id === selected.id ? "bg-[#2745c7]" : "bg-[rgb(14,22,52)]")}
          >
            {school.name}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        {applicants.map((applicant) => (
          <ApplicantRow key={applicant.id} applicant={applicant} onOpen={() => onOpen(applicant.id)} />
        ))}
        <YouRow chance={chance} profile={profile} />
      </div>
      <p className="text-[13px] font-semibold text-white/60">Estimates. Benchmarks are the mean {mean.toFixed(0)} ± {deviation.toFixed(0)} of estimated OVR.</p>
      {chance != null ? <EstimateNote /> : null}
    </div>
  );
}

function ProfileScreen({
  school,
  studentId,
  onBack,
  onCompare,
}: {
  school: DreamSchoolRecord;
  studentId: string;
  onBack: () => void;
  onCompare: () => void;
}) {
  const applicant = applicantsFor(school.id).find((item) => item.id === studentId);
  if (!applicant) {
    return (
      <div>
        <ScreenHeader title="Applicant" onBack={onBack} />
      </div>
    );
  }
  const detail = applicantProfile(applicant, school.id);
  return (
    <div className="pb-28">
      <ScreenHeader title={detail.username} onBack={onBack} />
      <div className="mt-4 flex items-center gap-4">
        <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#182044] text-[22px] font-black">{applicant.initials}</span>
        <div>
          <p className="text-[15px] font-semibold">{detail.username}</p>
          <p className="text-[14px] font-semibold text-white/70">{detail.grade}</p>
        </div>
      </div>
      <section className="mt-5 rounded-[20px] border border-white/10 bg-[rgb(14,22,52)] p-4">
        <h2 className="text-[18px] font-black">Performance Overview</h2>
        <div className="mt-4 flex flex-col gap-3">
          {detail.metrics.map((metric) => (
            <div key={metric.label} className="grid grid-cols-[96px_1fr_32px] items-center gap-3">
              <span className="text-[14px] font-extrabold">{metric.label}</span>
              <span className="h-2 overflow-hidden rounded-full bg-white/10">
                <span className={cn("block h-full rounded-full", metric.score >= 80 ? "bg-[#34d399]" : metric.score >= 65 ? "bg-[#fbbf24]" : "bg-[#f87171]")} style={{ width: `${metric.score}%` }} />
              </span>
              <span className="text-right text-[15px] font-black">{metric.score}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-[20px] border border-white/10 bg-[rgb(14,22,52)] p-4">
        <h2 className="text-[18px] font-black">AP Classes <span className="ml-2 rounded-full bg-white/10 px-2 py-1 text-[13px]">{detail.apClasses.length}</span></h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {detail.apClasses.map((name) => (
            <p key={name} className="text-[14px] font-semibold text-white/90">
              {name}
            </p>
          ))}
        </div>
      </section>
      <section className="mt-4 rounded-[20px] border border-white/10 bg-[rgb(14,22,52)] p-4">
        <h2 className="text-[18px] font-black">Academic Snapshot</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            ["GPA", detail.gpa],
            ["SAT", detail.sat],
            ["Rank", detail.classRank],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-[12px] font-semibold text-white/55">{label}</p>
              <p className="text-[22px] font-black">{value}</p>
            </div>
          ))}
        </div>
      </section>
      <button type="button" onClick={onCompare} className="fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-[760px] items-center justify-between border-t border-[#243056] bg-[#070a16] px-5 py-4 text-left">
        <span>
          <span className="block text-[17px] font-black">Compare with you</span>
          <span className="mt-1 block text-[13px] font-semibold text-white/70">See your metrics next to {applicant.name}</span>
        </span>
        <span className="text-[18px] font-black text-[#2745c7]">↔</span>
      </button>
    </div>
  );
}

function CompareCard({
  school,
  studentId,
  profile,
  overall,
  onClose,
}: {
  school: DreamSchoolRecord;
  studentId: string;
  profile: Profile;
  overall: number;
  onClose: () => void;
}) {
  const applicant = applicantsFor(school.id).find((item) => item.id === studentId);
  if (!applicant) return null;
  const them = applicantProfile(applicant, school.id);
  const chance = schoolChance(school.acceptancePercent, overall);
  const you = studentMetrics(profile, chance);
  const rows: [string, string, string][] = [
    ["Student Overall", you.overall, String(them.overall)],
    ["Model estimate", you.chance, `${applicant.matchPercent}%`],
    ["GPA (Weighted)", you.gpa, them.weightedGpa],
    ["SAT / ACT", you.satAct, them.satAct],
    ["AP Classes Taken", you.ap, String(them.apCount)],
    ["Honors Courses", you.honors, String(them.honors)],
    ["Extracurriculars", you.clubs, them.clubs],
    ["Leadership Roles", you.leadership, String(them.leadership)],
    ["Awards", you.awards, String(them.awards)],
    ["Essay Status", you.essay, them.essay],
    ["Rec Letters", you.letters, them.letters],
    ["Intended Major", you.major, them.major],
  ];
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 px-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-[420px] overflow-y-auto rounded-[22px] border border-[#2745c7]/30 bg-[rgb(14,22,52)] p-4" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[18px] font-black">You and {applicant.name}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center">
            <X size={16} />
          </button>
        </div>
        <div className="mb-2 grid grid-cols-[1.2fr_1fr_1fr] text-[12px] font-extrabold text-[#8ea0ff]">
          <span />
          <span>You</span>
          <span>{applicant.name.split(" ")[0]}</span>
        </div>
        <div className="flex flex-col">
          {rows.map(([label, yours, theirs]) => (
            <div key={label} className="grid grid-cols-[1.2fr_1fr_1fr] gap-2 border-t border-white/10 py-2.5 text-[14px]">
              <span className="font-extrabold">{label}</span>
              <span className="font-bold">{yours}</span>
              <span className="font-bold text-white/80">{theirs}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RemoveCard({ schools, onRemove, onClose }: { schools: DreamSchoolRecord[]; onRemove: (id: string) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 px-6" onClick={onClose}>
      <div className="w-full max-w-[360px] rounded-[22px] border border-[#2745c7]/30 bg-[rgb(14,22,52)] p-4" onClick={(event) => event.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[18px] font-black">Remove a dream school</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-8 w-8 place-items-center">
            <X size={16} />
          </button>
        </div>
        {schools.length === 0 ? (
          <p className="text-[15px] font-semibold text-white/80">Add a dream school first. Then you can remove it here.</p>
        ) : (
          <>
            <p className="mb-3 text-[14px] font-semibold text-white/70">Tap a school to remove it.</p>
            <div className="flex flex-col gap-2">
              {schools.map((school) => (
                <button key={school.id} type="button" onClick={() => onRemove(school.id)} className="flex items-center justify-between rounded-2xl bg-white/6 px-3.5 py-3.5 text-left">
                  <span className="text-[16px] font-extrabold">{school.name}</span>
                  <Trash2 className="text-[#e12e38]" size={16} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function ScreenHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <button type="button" aria-label="Back" onClick={onBack} className="grid h-11 w-11 place-items-center">
        <ArrowLeft size={22} />
      </button>
      <h1 className="text-[24px] font-black">{title}</h1>
    </div>
  );
}

function SchoolMark({ school, large = false }: { school: DreamSchoolRecord; large?: boolean }) {
  const size = large ? "h-24 w-24" : "h-11 w-11";
  if (school.domain) return <CollegeLogo domain={school.domain} className={cn(size, "rounded-2xl object-contain")} />;
  return <span className={cn("grid place-items-center rounded-2xl bg-[#1c2844] font-black", size, large ? "text-4xl" : "text-lg")}>{school.name.slice(0, 1)}</span>;
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (!parts.length) return "•";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function studentMetrics(profile: Profile, chance: number | null) {
  const scores = displayedScores(profile);
  const apFromTests = profile.apTests.filter((test) => test.name.trim()).length;
  const apFromClasses = profile.classes.filter((item) => /^ap\b/i.test(item.name) || /^ap$/i.test(item.standing)).length;
  const honors = profile.classes.filter((item) => /honor/i.test(`${item.name} ${item.standing}`)).length;
  const clubNames = [
    ...profile.activityCards.map((card) => card.name.trim()),
    ...Object.values(profile.activities).flat().map((name) => name.trim()),
  ].filter(Boolean);
  const leadershipRoles = [
    ...profile.activityCards.map((card) => card.role),
    ...Object.values(profile.details).map((detail) => detail.role ?? ""),
  ];
  const leadership = leadershipRoles.filter((role) => /president|founder|captain|officer|chair|vice|director|editor|\blead\b/i.test(role)).length;
  const awards = Object.values(profile.details).filter((detail) => detail.level?.trim()).length;
  const namedLetters = profile.letters.filter((letter) => letter.name.trim()).length;
  const ratings = profile.essayRatings ?? [];
  const essay = ratings.some((value) => value > 0) ? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length >= 4 ? "Complete" : "In Progress") : "—";
  const sat = profile.sat.trim();
  const act = profile.act.trim();
  return {
    overall: String(scores.overall),
    chance: chance == null ? "—" : `${chance}%`,
    gpa: profile.gpaWeighted.trim() || "—",
    satAct: sat && act ? `${sat} / ${act}` : sat || (act ? `ACT ${act}` : "—"),
    ap: String(apFromTests + apFromClasses),
    honors: String(honors),
    clubs: `${new Set(clubNames).size} clubs`,
    leadership: String(leadership),
    awards: String(awards),
    essay,
    letters: namedLetters > 0 ? "Ready" : "Pending",
    major: profile.major?.trim() || "—",
  };
}
