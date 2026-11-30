import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { ChevronRight, Heart, MapPin, Share2, SlidersHorizontal, Trash2, X } from "lucide-react";
import { ActionButton, EstimateNote } from "@/components/ui";
import { admissionChance } from "@/lib/admission";
import { googleFavicon, loadDiscoverCatalog, siteIcon, type CatalogCollege } from "@/lib/collegeSearch";
import {
  CAMPUS_LIFE,
  DISCOVER_PILLS,
  DISTANCE_ANY,
  TUITION_CAP,
  activeFilterCount,
  badgeText,
  bandForMiles,
  blankFilters,
  chancePaint,
  distanceBandLabel,
  funDeck,
  homeStateLabel,
  milesForBand,
  money,
  normalizeFilters,
  rankedDecks,
  saveDiscover,
  scoreCollege,
  searchColleges,
  searchMajors,
  stateAbbrev,
  todayStamp,
  type DiscoverPill,
  type RankedList,
} from "@/lib/discover";
import { DREAM_SCHOOL_LIMIT, saveDreamSchools } from "@/lib/dreamSchools";
import { displayedScores } from "@/lib/scoring";
import { useOnboarding } from "@/onboarding/store";
import type { DiscoverFilters } from "@/onboarding/types";
import { cn } from "@/lib/utils";

let rememberedFunCursor = 0;

export function DiscoverTab() {
  const { profile, update } = useOnboarding();
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const [pill, setPill] = useState<DiscoverPill>("For You");
  const [catalog, setCatalog] = useState<CatalogCollege[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [funCursor, setFunCursor] = useState(rememberedFunCursor);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState<DiscoverFilters>(() => blankFilters());
  const [intake, setIntake] = useState<DiscoverFilters>(() => blankFilters());
  const [sheetCollege, setSheetCollege] = useState<CatalogCollege | null>(null);
  const [query, setQuery] = useState("");

  const scores = displayedScores(profile);
  const filters = normalizeFilters(profile.discoverFilters);
  const home = stateAbbrev(profile.state);
  const stateLabel = homeStateLabel(profile.state);
  const count = activeFilterCount(profile.filtersSaved ? filters : blankFilters());

  useEffect(() => {
    rememberedFunCursor = funCursor;
  }, [funCursor]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    loadDiscoverCatalog(controller.signal)
      .then((rows) => {
        if (controller.signal.aborted) return;
        setCatalog(rows);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (controller.signal.aborted) return;
        setFailed(true);
        setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  const funOrder = useMemo(() => funDeck(catalog ?? []), [catalog]);
  const decks = useMemo(() => {
    const built = rankedDecks(catalog ?? [], filters, scores.overall, home);
    const blocked = new Set([...(profile.discoverPasses ?? []), ...(profile.favorites ?? [])].map((name) => name.toLowerCase()));
    const open = (rows: CatalogCollege[]) => rows.filter((college) => !blocked.has(college.name.toLowerCase()));
    return {
      forYou: open(built.forYou),
      safety: open(built.safety),
      target: open(built.target),
      reach: open(built.reach),
    };
  }, [catalog, filters, scores.overall, home, profile.discoverPasses, profile.favorites]);

  const list = listKey(pill);
  const college = pill === "Fun" ? funOrder[funCursor] ?? null : list ? decks[list][0] ?? null : null;

  useEffect(() => {
    if (!profile.filtersSaved || !college) return;
    if (pill !== "Fun" && !list) return;
    const current = profileRef.current;
    const today = todayStamp();
    const seen = current.discoverDay === today ? current.discoverSeen ?? [] : [];
    if (seen.includes(college.name)) return;
    const discoverSeen = [...seen, college.name];
    update({ discoverDay: today, discoverSeen });
    void saveDiscover({ ...current, discoverDay: today, discoverSeen });
  }, [college, list, pill, profile.filtersSaved, update]);

  useEffect(() => {
    setSheetCollege(null);
  }, [pill, college?.name]);

  function commitFilters(next: DiscoverFilters, openForYou: boolean) {
    const current = profileRef.current;
    const patch = { discoverFilters: next, filtersSaved: true };
    update(patch);
    void saveDiscover({ ...current, ...patch });
    setFiltersOpen(false);
    if (openForYou) setPill("For You");
  }

  function resetFilters() {
    const next = blankFilters();
    setDraft(next);
    setIntake(next);
    const current = profileRef.current;
    update({ discoverFilters: next, filtersSaved: current.filtersSaved });
    void saveDiscover({ ...current, discoverFilters: next });
  }

  function passSchool(target: CatalogCollege) {
    if (pill === "Fun") {
      setFunCursor((cursor) => cursor + 1);
      return;
    }
    const current = profileRef.current;
    if ((current.discoverPasses ?? []).includes(target.name)) return;
    const discoverPasses = [...(current.discoverPasses ?? []), target.name];
    update({ discoverPasses });
    void saveDiscover({ ...current, discoverPasses });
  }

  function heartSchool(target: CatalogCollege) {
    if (pill === "Fun") {
      setFunCursor((cursor) => cursor + 1);
      return;
    }
    const current = profileRef.current;
    const favorites = (current.favorites ?? []).includes(target.name) ? current.favorites : [...(current.favorites ?? []), target.name];
    const already = current.dreamSchoolRecords.some((school) => school.name.toLowerCase() === target.name.toLowerCase());
    let records = current.dreamSchoolRecords;
    let selected = current.selectedDreamSchoolId;
    if (!already && records.length < DREAM_SCHOOL_LIMIT) {
      const record = {
        id: target.name,
        name: target.name,
        domain: target.domain,
        acceptancePercent: target.acceptancePercent,
        averageSat: target.averageSat,
      };
      records = [...records, record];
      if (!selected) selected = record.id;
    }
    const patch = {
      favorites,
      dreamSchoolRecords: records,
      dreamSchools: records.map((school) => school.name),
      dreamSchool: records[0]?.name ?? null,
      selectedDreamSchoolId: selected,
    };
    update(patch);
    void saveDiscover({ ...current, ...patch });
    void saveDreamSchools({ ...current, ...patch }).catch(() => undefined);
  }

  function removeFavorite(name: string) {
    const current = profileRef.current;
    const favorites = (current.favorites ?? []).filter((item) => item !== name);
    update({ favorites });
    void saveDiscover({ ...current, favorites });
  }

  function openFromSearch(target: CatalogCollege) {
    const current = profileRef.current;
    const today = todayStamp();
    const seen = current.discoverDay === today ? current.discoverSeen ?? [] : [];
    if (!seen.includes(target.name)) {
      const discoverSeen = [...seen, target.name];
      update({ discoverDay: today, discoverSeen });
      void saveDiscover({ ...current, discoverDay: today, discoverSeen });
    }
    setSheetCollege(target);
  }

  function reviewAgain() {
    const next = blankFilters();
    const current = profileRef.current;
    const patch = { discoverPasses: [], discoverFilters: next, filtersSaved: true };
    setIntake(next);
    update(patch);
    void saveDiscover({ ...current, ...patch });
  }

  const score = college && list ? scoreCollege(college, filters, list, scores.overall, home) : null;
  const hits = useMemo(
    () => (catalog ? searchColleges(catalog, query, filters, scores.overall, home) : []),
    [catalog, query, filters, scores.overall, home],
  );
  const visibleHits = hits;

  return (
    <div className="mx-auto w-full max-w-[760px]">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-black tracking-[-0.03em]">Find Your Match</h1>
        <button
          type="button"
          aria-label={count > 0 ? `Filters, ${badgeText(count)} on` : "Filters"}
          onClick={() => {
            setDraft(profile.filtersSaved ? normalizeFilters(profile.discoverFilters) : intake);
            setFiltersOpen(true);
          }}
          className="relative grid h-11 w-11 place-items-center rounded-2xl bg-[rgb(14,22,52)]"
        >
          <SlidersHorizontal size={18} />
          {count > 0 ? (
            <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#2745c7] px-1 text-[11px] font-black">
              {badgeText(count)}
            </span>
          ) : null}
        </button>
      </header>

      {profile.filtersSaved ? (
        <>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Discover lists">
            {DISCOVER_PILLS.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={pill === name}
                onClick={() => setPill(name)}
                className={cn("h-10 shrink-0 rounded-full px-4 text-[14px] font-extrabold", pill === name ? "bg-[#2745c7]" : "bg-[rgb(14,22,52)] text-[#d5d8ea]")}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="mt-4">
            {pill === "Favorites" ? (
              <Favorites
                names={profile.favorites ?? []}
                catalog={catalog ?? []}
                overall={scores.overall}
                onOpen={(target) => setSheetCollege(target)}
                onRemove={removeFavorite}
              />
            ) : pill === "Search" ? (
              <SearchPane
                query={query}
                hits={visibleHits}
                onQuery={setQuery}
                onOpen={openFromSearch}
              />
            ) : loading ? (
              <Empty title="Loading College Scorecard" body="Pulling the full national college catalog now." />
            ) : failed ? (
              <Empty title="The college catalog did not load." body="The national list did not come back." action="Try again" onAction={() => setAttempt((value) => value + 1)} />
            ) : !college ? (
              <ListEmpty pill={pill} onReview={reviewAgain} onForYou={() => setPill("For You")} onRestart={() => setFunCursor(0)} />
            ) : (
              <CardStack
                college={college}
                lines={score?.lines ?? []}
                overall={scores.overall}
                sheet={sheetCollege}
                onOpen={() => setSheetCollege(college)}
                onCloseSheet={() => setSheetCollege(null)}
                onPass={() => passSchool(college)}
                onSave={() => heartSchool(college)}
              />
            )}
          </div>
        </>
      ) : (
        <IntakeCard
          draft={intake}
          stateLabel={stateLabel}
          onChange={setIntake}
          onSave={() => commitFilters(intake, true)}
        />
      )}

      {filtersOpen ? (
        <FilterSheet
          draft={draft}
          stateLabel={stateLabel}
          onChange={setDraft}
          onClose={() => setFiltersOpen(false)}
          onReset={resetFilters}
          onApply={() => commitFilters(draft, !profile.filtersSaved)}
        />
      ) : null}
      {sheetCollege && !(college && (pill === "Fun" || list)) ? (
        <div className="fixed inset-0 z-40 bg-[#070A16]">
          <div className="relative mx-auto h-full max-w-[760px]">
            <SchoolSheet college={sheetCollege} onClose={() => setSheetCollege(null)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function listKey(pill: DiscoverPill): RankedList | null {
  if (pill === "For You") return "forYou";
  if (pill === "Safety") return "safety";
  if (pill === "Target") return "target";
  if (pill === "Reach") return "reach";
  return null;
}

function IntakeCard({
  draft,
  stateLabel,
  onChange,
  onSave,
}: {
  draft: DiscoverFilters;
  stateLabel: string;
  onChange: (next: DiscoverFilters) => void;
  onSave: () => void;
}) {
  function patch(partial: Partial<DiscoverFilters>) {
    onChange({ ...draft, ...partial });
  }
  return (
    <section className="mt-4 max-h-[calc(100dvh-11rem)] overflow-y-auto rounded-[28px] bg-[rgb(14,22,52)] p-5">
      <h2 className="text-[28px] font-black">Find your colleges</h2>
      <p className="mt-2 text-[15px] font-semibold leading-6 text-[#c9d0ea]">
        A few taps. Out of state is enough on its own, and you can narrow a region after that.
      </p>
      <Section title="Major">
        <MajorPicker selected={draft.major} onSelect={(major) => patch({ major })} />
      </Section>
      <Section title="Acceptance rate">
        <AcceptancePicker value={draft.acceptance} onChange={(acceptance) => patch({ acceptance })} />
      </Section>
      <Section title="Where">
        <Choices
          value={draft.location}
          options={[
            { id: "in", label: `In ${stateLabel}` },
            { id: "out", label: "Out of state" },
            { id: "any", label: "Anywhere" },
          ]}
          onChange={(location) => patch({ location, region: location === "out" ? draft.region : "any" })}
        />
        {draft.location === "in" ? <p className="mt-3 text-[14px] font-semibold text-[#c9d0ea]">Showing schools in {stateLabel}.</p> : null}
        {draft.location === "out" ? (
          <>
            <div className="mt-3">
              <Choices
                value={draft.region}
                options={[
                  { id: "any", label: "Any region" },
                  { id: "Northeast", label: "Northeast" },
                  { id: "Southeast", label: "Southeast" },
                  { id: "Midwest", label: "Midwest" },
                  { id: "Southwest", label: "Southwest" },
                  { id: "West Coast", label: "West Coast" },
                ]}
                onChange={(region) => patch({ region })}
              />
            </div>
            <p className="mt-3 text-[14px] font-semibold text-[#c9d0ea]">Out of state covers every other state. Pick a region only if you want fewer schools.</p>
          </>
        ) : null}
      </Section>
      <Section title="Public or private">
        <Choices
          value={draft.ownership}
          options={[
            { id: "any", label: "Either" },
            { id: "public", label: "Public" },
            { id: "private", label: "Private" },
          ]}
          onChange={(ownership) => patch({ ownership })}
        />
      </Section>
      <Section title="Campus">
        <Choices
          value={draft.campus}
          options={[
            { id: "urban", label: "Urban" },
            { id: "suburban", label: "Suburban" },
            { id: "rural", label: "Rural" },
            { id: "any", label: "Any" },
          ]}
          onChange={(campus) => patch({ campus })}
        />
      </Section>
      <Section title="Size">
        <Choices
          value={draft.size}
          options={[
            { id: "small", label: "Small · < 5K" },
            { id: "medium", label: "Medium · 5K–15K" },
            { id: "large", label: "Large · 15K+" },
            { id: "any", label: "Any size" },
          ]}
          onChange={(size) => patch({ size })}
        />
      </Section>
      <Section title="Distance">
        <Choices
          value={draft.distance}
          options={[
            { id: "local", label: "Local · < 50 mi" },
            { id: "near", label: "Near · < 250 mi" },
            { id: "medium", label: "Medium · 250–750" },
            { id: "far", label: "Far · 750–1,500" },
            { id: "flight", label: "Flight · 1,500+" },
            { id: "any", label: "Any distance" },
          ]}
          onChange={(distance) => patch({ distance, distanceMiles: milesForBand(distance) })}
        />
      </Section>
      <Section title="Tuition">
        <Choices
          value={String(draft.tuitionMax)}
          options={[
            { id: "20000", label: "Under $20,000" },
            { id: "40000", label: "Under $40,000" },
            { id: "60000", label: "Under $60,000" },
            { id: "80000", label: "Any budget" },
          ]}
          onChange={(tuition) => patch({ tuitionMax: Number(tuition) })}
        />
      </Section>
      <Section title="Nice to have">
        <Toggles
          values={{
            Sports: draft.sports,
            Research: draft.research,
            Clubs: draft.clubs,
            Internships: draft.internships,
            Careers: draft.careers,
            Aid: draft.aid,
          }}
          onToggle={(label) => {
            const key = { Sports: "sports", Research: "research", Clubs: "clubs", Internships: "internships", Careers: "careers", Aid: "aid" }[label] as
              | "sports"
              | "research"
              | "clubs"
              | "internships"
              | "careers"
              | "aid";
            patch({ [key]: !draft[key] });
          }}
        />
      </Section>
      <div className="mt-6">
        <ActionButton enabled={Boolean(draft.major.trim())} onClick={onSave}>
          Show my colleges
        </ActionButton>
      </div>
    </section>
  );
}

function FilterSheet({
  draft,
  stateLabel,
  onChange,
  onClose,
  onReset,
  onApply,
}: {
  draft: DiscoverFilters;
  stateLabel: string;
  onChange: (next: DiscoverFilters) => void;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
}) {
  const count = activeFilterCount(draft);
  function patch(partial: Partial<DiscoverFilters>) {
    onChange({ ...draft, ...partial });
  }
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#070A16]">
      <div className="border-b border-white/10 bg-[radial-gradient(90%_120%_at_0%_0%,rgba(39,69,199,0.45),transparent_60%),#070A16]">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between px-5 py-4">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.18em] text-[#8ea0ff]">DISCOVER</p>
            <h2 className="text-[30px] leading-none font-black">Filters</h2>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onReset} className="rounded-full bg-white/10 px-4 py-2 text-[13px] font-extrabold">
              Reset
            </button>
            <button type="button" aria-label="Close filters" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-[rgb(14,22,52)]">
              <X size={18} />
            </button>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[760px] flex-1 overflow-y-auto px-5 pt-2 pb-32">
        <Section title="ACCEPTANCE RATE">
          <AcceptancePicker value={draft.acceptance} onChange={(acceptance) => patch({ acceptance })} />
        </Section>
        <Section title="LOCATION">
          <Choices
            value={draft.location}
            options={[
              { id: "in", label: "In-State" },
              { id: "out", label: "Out-of-State" },
              { id: "any", label: "Any" },
            ]}
            onChange={(location) => patch({ location, region: location === "out" ? draft.region : "any" })}
          />
          {draft.location === "in" ? <p className="mt-3 text-[14px] font-semibold text-[#c9d0ea]">Showing schools in {stateLabel}.</p> : null}
          {draft.location === "out" ? (
            <>
              <p className="mt-3 text-[14px] font-semibold text-[#c9d0ea]">Which out-of-state regions do you prefer?</p>
              <div className="mt-3">
                <Choices
                  value={draft.region}
                  options={[
                    { id: "any", label: "Any" },
                    { id: "Northeast", label: "Northeast" },
                    { id: "Southeast", label: "Southeast" },
                    { id: "Midwest", label: "Midwest" },
                    { id: "Southwest", label: "Southwest" },
                    { id: "West Coast", label: "West Coast" },
                    { id: "International", label: "International" },
                  ]}
                  onChange={(region) => patch({ region })}
                />
              </div>
            </>
          ) : null}
          <label className="mt-4 flex h-14 items-center gap-3 rounded-[18px] border border-white/10 bg-[#0F1633] px-4">
            <MapPin size={18} className="text-[#8296b9]" />
            <input
              value={draft.specificPlace}
              onChange={(event) => patch({ specificPlace: event.target.value })}
              placeholder="e.g. Miami, Boston, Los Angeles"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              className="h-full w-full bg-transparent font-bold capitalize outline-none placeholder:text-[#8296b9] placeholder:normal-case"
            />
          </label>
          {draft.specificPlace.trim() ? <p className="mt-2 text-[14px] font-semibold text-[#2745c7]">Only showing colleges in or near "{draft.specificPlace.trim()}"</p> : null}
        </Section>
        <Section title="INTENDED MAJOR">
          <MajorPicker selected={draft.major} onSelect={(major) => patch({ major })} />
        </Section>
        <Section title="TUITION COST">
          <p className="mb-2 text-[16px] font-black">{draft.tuitionMax >= TUITION_CAP ? "No limit" : money(draft.tuitionMax)}</p>
          <input
            aria-label="Tuition cost"
            type="range"
            min={0}
            max={TUITION_CAP}
            step={1000}
            value={draft.tuitionMax}
            onChange={(event) => patch({ tuitionMax: Number(event.target.value) })}
            className="w-full accent-[#2745c7]"
          />
        </Section>
        <Section title="SCHOOL SIZE">
          <Choices
            value={draft.size}
            options={[
              { id: "small", label: "Small < 5K" },
              { id: "medium", label: "Medium 5K–15K" },
              { id: "large", label: "Large 15K+" },
              { id: "any", label: "No Preference" },
            ]}
            onChange={(size) => patch({ size })}
          />
        </Section>
        <Section title="CAMPUS SETTING">
          <Choices
            value={draft.campus}
            options={[
              { id: "urban", label: "Urban" },
              { id: "suburban", label: "Suburban" },
              { id: "rural", label: "Rural" },
              { id: "any", label: "Any" },
            ]}
            onChange={(campus) => patch({ campus })}
          />
        </Section>
        <Section title="DISTANCE FROM HOME">
          <p className="mb-2 text-[16px] font-black">{distanceBandLabel(draft.distanceMiles)}</p>
          <input
            aria-label="Distance from home"
            type="range"
            min={0}
            max={DISTANCE_ANY}
            step={10}
            value={draft.distanceMiles}
            onChange={(event) => {
              const distanceMiles = Number(event.target.value);
              patch({ distanceMiles, distance: bandForMiles(distanceMiles) });
            }}
            className="w-full accent-[#2745c7]"
          />
        </Section>
        <Section title="CAMPUS LIFE">
          <Toggles
            values={Object.fromEntries(CAMPUS_LIFE.map((name) => [name, draft.campusLife.includes(name)]))}
            onToggle={(label) => {
              const campusLife = draft.campusLife.includes(label) ? draft.campusLife.filter((item) => item !== label) : [...draft.campusLife, label];
              patch({ campusLife });
            }}
          />
        </Section>
        <Section title="COST AFTER AID">
          <button
            type="button"
            aria-pressed={draft.netCostOn}
            onClick={() => patch({ netCostOn: !draft.netCostOn })}
            className={cn(
              "rounded-full border px-4 py-2.5 text-[14px] font-extrabold",
              draft.netCostOn ? "border-[#9eb0ff] bg-[#2745c7] shadow-[0_0_18px_rgba(39,69,199,0.45)]" : "border-white/10 bg-[#070A16]",
            )}
          >
            Limit estimated net cost
          </button>
          <p className="mt-3 text-[14px] font-bold text-[#c9d0ea]">Max net cost {money(draft.netCostMax)}</p>
          <input
            aria-label="Max net cost"
            type="range"
            min={5000}
            max={TUITION_CAP}
            step={1000}
            disabled={!draft.netCostOn}
            value={draft.netCostMax}
            onChange={(event) => patch({ netCostMax: Number(event.target.value) })}
            className="mt-2 w-full accent-[#2745c7] disabled:opacity-40"
          />
        </Section>
        <Section title="PUBLIC OR PRIVATE">
          <Choices
            value={draft.ownership}
            options={[
              { id: "any", label: "Any" },
              { id: "public", label: "Public" },
              { id: "private", label: "Private" },
            ]}
            onChange={(ownership) => patch({ ownership })}
          />
        </Section>
        <Section title="OPPORTUNITIES">
          <Toggles
            values={{
              Sports: draft.sports,
              Clubs: draft.clubs,
              "Research opportunities": draft.research,
              "Internship opportunities": draft.internships,
              "Study-abroad programs": draft.studyAbroad,
            }}
            onToggle={(label) => {
              const key = {
                Sports: "sports",
                Clubs: "clubs",
                "Research opportunities": "research",
                "Internship opportunities": "internships",
                "Study-abroad programs": "studyAbroad",
              }[label] as "sports" | "clubs" | "research" | "internships" | "studyAbroad";
              patch({ [key]: !draft[key] });
            }}
          />
        </Section>
        <Section title="OUTCOMES & CAMPUS">
          <Toggles
            values={{
              "Campus safety": draft.campusSafety,
              "Weather fit": draft.weather,
              "Graduation rate": draft.graduation,
              "Career outcomes": draft.careers,
              "Average starting salary": draft.salary,
            }}
            onToggle={(label) => {
              const key = {
                "Campus safety": "campusSafety",
                "Weather fit": "weather",
                "Graduation rate": "graduation",
                "Career outcomes": "careers",
                "Average starting salary": "salary",
              }[label] as "campusSafety" | "weather" | "graduation" | "careers" | "salary";
              patch({ [key]: !draft[key] });
            }}
          />
        </Section>
        <Section title="FINANCIAL AID">
          <Toggles
            values={{
              "Merit Scholarships": draft.merit,
              "Need-Based Aid": draft.need,
              "High Aid Availability": draft.highAid,
            }}
            onToggle={(label) => {
              const key = {
                "Merit Scholarships": "merit",
                "Need-Based Aid": "need",
                "High Aid Availability": "highAid",
              }[label] as "merit" | "need" | "highAid";
              patch({ [key]: !draft[key] });
            }}
          />
        </Section>
      </div>
      <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#070A16]/95 px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-[760px]">
          <ActionButton onClick={onApply}>{count === 0 ? "Show every college" : count === 1 ? "Apply 1 filter" : `Apply ${count} filters`}</ActionButton>
        </div>
      </div>
    </div>
  );
}

function CardStack({
  college,
  lines,
  overall,
  sheet,
  onOpen,
  onCloseSheet,
  onPass,
  onSave,
}: {
  college: CatalogCollege;
  lines: string[];
  overall: number;
  sheet: CatalogCollege | null;
  onOpen: () => void;
  onCloseSheet: () => void;
  onPass: () => void;
  onSave: () => void;
}) {
  const chance = admissionChance(college.acceptancePercent, overall);
  const published = college.acceptancePercent == null ? "—" : `${Math.round(college.acceptancePercent)}%`;
  const fit = fitOf(chance);
  const take = questyTake(college, overall, chance, lines);

  // ← pass, → save, Enter opens details.
  useEffect(() => {
    if (sheet) return undefined;
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "ArrowLeft") onPass();
      else if (event.key === "ArrowRight") onSave();
      else if (event.key === "Enter" && !(target && target.closest("button, [role=button]"))) onOpen();
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet, onPass, onSave, onOpen]);

  return (
    <div className="pb-28 md:pb-10">
      <div className="relative mx-auto max-w-[620px]">
        <SwipeCard college={college} onOpen={onOpen} onPass={onPass} onSave={onSave}>
          <div className="relative flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[var(--ink-2)]">
              <MapPin size={12} />
              {[college.city, college.state].filter(Boolean).join(", ") || "United States"}
            </span>
            <span className="fit-pill" style={{ color: fit.tone, borderColor: `${fit.tone}55`, background: `${fit.tone}14` }}>
              {fit.label}
            </span>
          </div>

          <div className="relative mt-6 flex items-center gap-5">
            <div className="school-halo shrink-0">
              <SchoolMark name={college.name} domain={college.domain} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[30px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[36px]">{college.name}</h2>
              {college.schoolType ? <p className="mt-1.5 text-[13px] text-[var(--ink-3)]">{college.schoolType}{college.enrollment ? ` · ${college.enrollment.toLocaleString("en-US")} students` : ""}</p> : null}
            </div>
          </div>

          <div className="relative mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
            <ChanceDial value={chance} tone={fit.tone} />
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-c)]">
                <img src="/questy.png" alt="" className="h-4 w-4" />
                Questy&apos;s take
              </p>
              <p className="mt-1.5 text-[14.5px] leading-snug text-[var(--ink)]">{take}</p>
            </div>
          </div>

          <dl className="relative mt-4 grid grid-cols-3 gap-2">
            <Stat label="Acceptance" value={published} />
            <Stat label="Avg SAT" value={college.averageSat == null ? "—" : String(college.averageSat)} />
            <Stat label="Avg GPA" value={college.averageGpa == null ? "—" : college.averageGpa.toFixed(2)} />
          </dl>
          <div className="relative mt-4 flex items-center justify-between text-[13px] text-[var(--ink-3)]">
            <span>{money(college.tuition)} tuition / yr</span>
            <span className="flex items-center gap-1 text-[var(--ink-2)]">Tap for full profile <ChevronRight size={14} /></span>
          </div>
          {chance != null ? <EstimateNote className="relative mt-2 text-[11px] font-normal text-[var(--ink-3)]" /> : null}
        </SwipeCard>
        {sheet ? <SchoolSheet college={sheet} onClose={onCloseSheet} /> : null}
      </div>
      {sheet ? null : (
        <div className="fixed inset-x-0 bottom-24 z-20 flex items-end justify-center gap-10 md:static md:mt-8">
          <LabeledButton label="Pass" onClick={onPass} className="swipe-btn swipe-pass">
            <X size={24} strokeWidth={2} />
          </LabeledButton>
          <LabeledButton label="Add to Dream Schools" onClick={onSave} className="swipe-btn swipe-save">
            <Heart size={24} strokeWidth={2} />
          </LabeledButton>
        </div>
      )}
    </div>
  );
}

function fitOf(chance: number | null): { label: string; tone: string } {
  if (chance == null) return { label: "No data", tone: "#9fb3d9" };
  if (chance >= 70) return { label: "Likely", tone: "#3dde8a" };
  if (chance >= 35) return { label: "Target", tone: "#f5c451" };
  return { label: "Reach", tone: "#ff7a8a" };
}

/** One sentence Questy writes for every card from the student's numbers. */
function questyTake(college: CatalogCollege, overall: number, chance: number | null, lines: string[]): string {
  const reasons = lines.filter(Boolean);
  const lead = reasons.length ? `${reasons[0].replace(/\.$/, "")}. ` : "";
  if (chance == null) return `${lead}${college.name} hasn't published an admit rate, so I can't estimate your odds yet.`;
  if (chance >= 70) return `${lead}You're in a strong spot here — a likely school worth keeping on your list.`;
  if (chance >= 35) return `${lead}A realistic target. Raising your OVR from ${overall} would push this into likely territory.`;
  return `${lead}This is a reach. Pair it with targets, and focus on your weakest pillar to close the gap.`;
}

function ChanceDial({ value, tone }: { value: number | null; tone: string }) {
  const radius = 30;
  const circ = 2 * Math.PI * radius;
  const dash = value == null ? 0 : circ * (value / 100);
  return (
    <div className="flex flex-col items-center gap-1.5">
    <div className="relative grid h-[84px] w-[84px] place-items-center">
      <svg viewBox="0 0 72 72" className="absolute inset-0 -rotate-90">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="6" />
        <circle cx="36" cy="36" r={radius} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} style={{ filter: `drop-shadow(0 0 6px ${tone})` }} className="transition-[stroke-dasharray] duration-700" />
      </svg>
      <p className="text-[22px] font-bold leading-none tracking-[-0.04em]" style={{ fontFamily: "var(--display)" }}>{value == null ? "—" : `${value}%`}</p>
    </div>
    <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-3)]">Your odds</p>
    </div>
  );
}

function SwipeCard({
  college,
  onOpen,
  onPass,
  onSave,
  children,
}: {
  college: CatalogCollege;
  onOpen: () => void;
  onPass: () => void;
  onSave: () => void;
  children: ReactNode;
}) {
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const xRef = useRef(0);
  const dragRef = useRef(false);
  const moved = useRef(false);
  useEffect(() => {
    xRef.current = 0;
    setX(0);
  }, [college.name]);

  function down(event: ReactPointerEvent<HTMLDivElement>) {
    moved.current = false;
    xRef.current = 0;
    dragRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.start = String(event.clientX);
  }
  function move(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const start = Number(event.currentTarget.dataset.start ?? event.clientX);
    const next = event.clientX - start;
    if (Math.abs(next) > 8) moved.current = true;
    xRef.current = next;
    setX(next);
  }
  function up() {
    const distance = xRef.current;
    xRef.current = 0;
    dragRef.current = false;
    setDragging(false);
    setX(0);
    if (distance >= 90) onSave();
    else if (distance <= -90) onPass();
  }
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Open ${college.name}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClick={() => {
        if (!moved.current) onOpen();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen();
      }}
      className="discover-card relative overflow-hidden rounded-[32px] p-6 sm:p-7"
      style={{
        transform: `translateX(${x}px) rotate(${x / 18}deg)`,
        transition: dragging ? "none" : "transform 180ms ease",
        touchAction: "none",
      }}
    >
      <span className="swipe-stamp swipe-stamp-save" style={{ opacity: Math.min(1, Math.max(0, (x - 20) / 70)) }}>Save</span>
      <span className="swipe-stamp swipe-stamp-pass" style={{ opacity: Math.min(1, Math.max(0, (-x - 20) / 70)) }}>Pass</span>
      {children}
    </div>
  );
}

function SchoolSheet({ college, onClose }: { college: CatalogCollege; onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pull, setPull] = useState(0);
  const [copied, setCopied] = useState(false);
  const facts: [string, string][] = [
    ["Acceptance Rate", college.acceptancePercent == null ? "—" : `${Math.round(college.acceptancePercent)}%`],
    ["Annual Tuition", money(college.tuition)],
    ["Average GPA", college.averageGpa == null ? "—" : college.averageGpa.toFixed(2)],
    ["Average SAT Score", college.averageSat == null ? "—" : String(college.averageSat)],
    ["Enrollment Size", college.enrollment == null ? "—" : college.enrollment.toLocaleString("en-US")],
    ["School Type", college.schoolType || "—"],
    ["Location", [college.city, college.state].filter(Boolean).join(", ") || "—"],
    ["Climate", "—"],
  ];
  const outcomes: [string, string][] = [
    ["Graduation Rate", "—"],
    ["Job Placement", "—"],
    ["Avg. Starting Salary", "—"],
    ["Internship Rate", "—"],
  ];

  async function share() {
    const place = [college.city, college.state].filter(Boolean).join(", ");
    const text = place ? `${college.name} — ${place}` : college.name;
    const url = college.domain ? `https://${college.domain}` : undefined;
    if (navigator.share) {
      try {
        await navigator.share({ title: college.name, text, url });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url ? `${text}\n${url}` : text);
    } catch {
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function grab(event: ReactPointerEvent<HTMLButtonElement>) {
    const start = event.clientY;
    const node = event.currentTarget;
    function move(next: PointerEvent) {
      setPull(Math.max(0, next.clientY - start));
    }
    function end(next: PointerEvent) {
      setPull(0);
      if (next.clientY - start > 90) onClose();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", end);
    }
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", end);
    try {
      node.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
  }

  return (
    <div className="sq-panel absolute inset-0 z-10 flex flex-col overflow-hidden rounded-[32px]" style={{ transform: `translateY(${pull}px)` }}>
      <div className="flex items-center px-4 pt-3">
        <div className="flex-1" />
        <button type="button" aria-label="Close school" onPointerDown={grab} className="h-1.5 w-14 rounded-full bg-white/30" />
        <div className="flex flex-1 justify-end">
          <button type="button" aria-label="Share" onClick={() => void share()} className="grid h-10 w-10 place-items-center">
            <Share2 size={18} />
          </button>
        </div>
      </div>
      {copied ? <p className="px-5 text-right text-[12px] font-bold text-[#8ea0ff]">Copied</p> : null}
      <div className="flex items-center gap-3 px-5 pt-2">
        <SchoolMark name={college.name} domain={college.domain} large />
        <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.03em]">{college.name}</h2>
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {[0, 1].map((dot) => (
          <span key={dot} className={cn("h-1.5 w-6 rounded-full", page === dot ? "bg-white" : "bg-white/25")} />
        ))}
      </div>
      <div
        ref={scroller}
        onScroll={() => {
          const node = scroller.current;
          if (!node) return;
          setPage(node.scrollLeft > node.clientWidth / 2 ? 1 : 0);
        }}
        className="mt-3 flex flex-1 snap-x snap-mandatory overflow-x-auto"
      >
        <section className="w-full shrink-0 snap-center overflow-y-auto px-5 pb-4">
          <h3 className="text-[18px] font-black">Key Facts</h3>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            {facts.filter(([, value]) => value !== "—").map(([label, value]) => (
              <div key={label} className="rounded-[16px] border border-white/10 bg-white/[0.04] px-3.5 py-3">
                <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-3)]">{label}</dt>
                <dd className="mt-1 text-[16px] font-semibold text-[var(--ink)]">{value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-5 text-[18px] font-black">Campus photos</h3>
          <p className="mt-2 text-[14px] font-semibold text-[#9aa3c2]">No campus photos in the catalog.</p>
        </section>
        <section className="w-full shrink-0 snap-center overflow-y-auto px-5 pb-4">
          <h3 className="text-[18px] font-black">Outcomes</h3>
          {outcomes.some(([, value]) => value !== "—") ? (
            <dl className="mt-3 grid grid-cols-2 gap-2">
              {outcomes.filter(([, value]) => value !== "—").map(([label, value]) => (
                <div key={label} className="rounded-[16px] border border-white/10 bg-white/[0.04] px-3.5 py-3">
                  <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-3)]">{label}</dt>
                  <dd className="mt-1 text-[16px] font-semibold text-[var(--ink)]">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 rounded-[16px] border border-white/10 bg-white/[0.04] px-4 py-3 text-[13.5px] text-[var(--ink-3)]">
              Outcome data for {college.name} isn&apos;t in the catalog yet. Ask Questy how it compares to your other schools.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function Favorites({
  names,
  catalog,
  overall,
  onOpen,
  onRemove,
}: {
  names: string[];
  catalog: CatalogCollege[];
  overall: number;
  onOpen: (college: CatalogCollege) => void;
  onRemove: (name: string) => void;
}) {
  if (!names.length) {
    return <Empty title="No favorites yet" body="Heart schools in For You to build your ranked list." />;
  }
  return (
    <ul className="space-y-3">
      {names.map((name, index) => {
        const college = catalog.find((item) => item.name.toLowerCase() === name.toLowerCase()) ?? stubCollege(name);
        const chance = admissionChance(college.acceptancePercent, overall);
        return <FavoriteRow key={name} rank={index + 1} college={college} chance={chance} onOpen={() => onOpen(college)} onRemove={() => onRemove(name)} />;
      })}
    </ul>
  );
}

function FavoriteRow({
  rank,
  college,
  chance,
  onOpen,
  onRemove,
}: {
  rank: number;
  college: CatalogCollege;
  chance: number | null;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const [x, setX] = useState(0);
  const start = useRef(0);
  const moved = useRef(false);
  const dragRef = useRef(false);
  return (
    <li className="relative overflow-hidden rounded-[18px] bg-[rgb(14,22,52)]">
      <button type="button" aria-label={`Remove ${college.name}`} onClick={onRemove} className="absolute inset-y-0 right-0 grid w-20 place-items-center bg-[#ef4444]">
        <Trash2 size={18} />
      </button>
      <div
        role="button"
        tabIndex={0}
        className="relative flex items-center gap-3 bg-[rgb(14,22,52)] px-4 py-4"
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={(event) => {
          moved.current = false;
          dragRef.current = true;
          start.current = event.clientX;
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            return;
          }
        }}
        onPointerMove={(event) => {
          if (!dragRef.current) return;
          const next = Math.min(0, event.clientX - start.current);
          if (Math.abs(next) > 8) moved.current = true;
          setX(next);
        }}
        onPointerUp={() => {
          dragRef.current = false;
          setX((value) => (value < -40 ? -80 : 0));
        }}
        onClick={() => {
          if (!moved.current) onOpen();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") onOpen();
        }}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#2745c7] text-[13px] font-black">{rank}</span>
        <span className="min-w-0 flex-1 truncate font-extrabold">{college.name}</span>
        <span className="font-black" style={{ color: chancePaint(chance) }}>
          {chance == null ? "—" : `${chance}%`}
        </span>
      </div>
    </li>
  );
}

function SearchPane({
  query,
  hits,
  onQuery,
  onOpen,
}: {
  query: string;
  hits: { college: CatalogCollege; percent: number | null }[];
  onQuery: (value: string) => void;
  onOpen: (college: CatalogCollege) => void;
}) {
  const trimmed = query.trim();
  return (
    <div>
      <input
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder="Search for a college"
        className="w-full rounded-[18px] bg-[rgb(14,22,52)] px-4 py-4 text-[16px] font-semibold outline-none placeholder:text-[#8e93a6]"
      />
      {!trimmed ? <p className="mt-4 text-[15px] font-semibold text-[#c9d0ea]">Type a college name to see details.</p> : null}
      {trimmed && hits.length === 0 ? <p className="mt-4 text-[15px] font-semibold text-[#c9d0ea]">No colleges match that search.</p> : null}
      <ul className="mt-3 space-y-2">
        {trimmed
          ? hits.map((hit) => (
              <li key={hit.college.name}>
                <button type="button" onClick={() => onOpen(hit.college)} className="flex w-full items-center gap-4 rounded-[28px] border border-white/10 bg-[rgb(14,22,52)] px-4 py-4 text-left">
                  <SchoolMark name={hit.college.name} domain={hit.college.domain} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[20px] font-black">{hit.college.name}</span>
                    <span className="mt-1 block truncate text-[14px] font-semibold text-[#9aa3c2]">{[hit.college.city, hit.college.state].filter(Boolean).join(", ")}</span>
                  </span>
                  <span className="font-black" style={{ color: chancePaint(hit.percent) }}>
                    {hit.percent == null ? "—" : `${hit.percent}%`}
                  </span>
                </button>
              </li>
            ))
          : null}
      </ul>
      {trimmed && hits.some((hit) => hit.percent != null) ? <EstimateNote className="mt-3" /> : null}
    </div>
  );
}

function ListEmpty({ pill, onReview, onForYou, onRestart }: { pill: DiscoverPill; onReview: () => void; onForYou: () => void; onRestart: () => void }) {
  if (pill === "Fun") {
    return (
      <Empty
        title="You've seen the popular schools"
        body="Fun is the most popular colleges. Swipes stay on this screen and nothing is saved."
        action="Start over"
        onAction={onRestart}
      />
    );
  }
  if (pill === "For You") {
    return (
      <Empty
        title="You're all caught up"
        body="Passed schools and favorites stay out of this list. A school stays here when it has a published admission estimate."
        action="Review again"
        onAction={onReview}
      />
    );
  }
  const copy =
    pill === "Safety"
      ? ["No safety schools", "A safety school needs an admission chance of at least 80%."]
      : pill === "Target"
        ? ["No target schools", "Target schools run from 50% through 79%."]
        : ["No reach schools", "Reach keeps a chance under 50%."];
  return <Empty title={copy[0]} body={copy[1]} action="Browse For You" onAction={onForYou} />;
}

function Empty({
  title,
  body,
  action,
  onAction,
  extra,
  onExtra,
}: {
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
  extra?: string;
  onExtra?: () => void;
}) {
  return (
    <div className="rounded-[28px] bg-[rgb(14,22,52)] px-5 py-8 text-center">
      <h2 className="text-[22px] font-black">{title}</h2>
      <p className="mt-2 text-[15px] font-semibold leading-6 text-[#c9d0ea]">{body}</p>
      {action && onAction ? (
        <div className="mt-5">
          <ActionButton onClick={onAction}>{action}</ActionButton>
        </div>
      ) : null}
      {extra && onExtra ? (
        <button type="button" onClick={onExtra} className="mt-3 text-[14px] font-extrabold text-[#8ea0ff]">
          {extra}
        </button>
      ) : null}
    </div>
  );
}

function SchoolMark({ name, domain, large = false }: { name: string; domain: string | null; large?: boolean }) {
  const favicon = domain ? googleFavicon(domain) : "";
  const [src, setSrc] = useState(favicon);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
    setSrc(favicon);
    if (!large || !domain) return undefined;
    const controller = new AbortController();
    void siteIcon(domain, controller.signal).then((icon) => {
      if (!controller.signal.aborted && icon) setSrc(icon);
    });
    return () => controller.abort();
  }, [domain, favicon, large]);
  const size = large ? "h-32 w-32 text-[48px]" : "h-24 w-24 text-[36px]";
  if (!src || failed) {
    return <span className={cn("grid place-items-center rounded-2xl bg-[#10182e] font-black", size)}>{name.trim().charAt(0).toUpperCase() || "?"}</span>;
  }
  return <img src={src} alt="" onError={() => setFailed(true)} className={cn("rounded-2xl bg-white object-contain p-1", size)} />;
}

function MajorPicker({ selected, onSelect }: { selected: string; onSelect: (major: string) => void }) {
  const [query, setQuery] = useState("");
  const majors = searchMajors(query);
  return (
    <div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search majors"
        className="mb-3 w-full rounded-[16px] bg-[#10182e] px-4 py-3 text-[15px] font-semibold outline-none placeholder:text-[#8e93a6]"
      />
      {selected && !majors.includes(selected) ? <p className="mb-2 text-[14px] font-extrabold text-[#8ea0ff]">{selected}</p> : null}
      {query.trim() && majors.length === 0 ? <p className="text-[14px] font-semibold text-[#c9d0ea]">No majors match “{query.trim()}”.</p> : null}
      <div className="flex flex-wrap gap-2">
        {majors.map((major) => (
          <button
            key={major}
            type="button"
            aria-pressed={selected === major}
            onClick={() => onSelect(major)}
            className={cn("rounded-full px-3 py-2 text-[13px] font-extrabold", selected === major ? "bg-[#2745c7]" : "bg-[#10182e]")}
          >
            {major}
          </button>
        ))}
      </div>
    </div>
  );
}

const ACCEPTANCE_OPTIONS: { id: DiscoverFilters["acceptance"]; label: string; hint: string }[] = [
  { id: "any", label: "Any", hint: "Every school" },
  { id: "under20", label: "Under 20%", hint: "Most selective" },
  { id: "20to50", label: "20–50%", hint: "Selective" },
  { id: "50to80", label: "50–80%", hint: "More open" },
  { id: "over80", label: "80%+", hint: "Open admission" },
];

function AcceptancePicker({ value, onChange }: { value: DiscoverFilters["acceptance"]; onChange: (id: DiscoverFilters["acceptance"]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {ACCEPTANCE_OPTIONS.map((option) => {
        const on = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-[18px] border px-3 py-3 text-left",
              on ? "border-[#9eb0ff] bg-[#2745c7] shadow-[0_0_22px_rgba(39,69,199,0.55)]" : "border-white/10 bg-[#070A16]",
            )}
          >
            <span className="block text-[15px] font-black">{option.label}</span>
            <span className={cn("mt-1 block text-[11px] font-bold", on ? "text-white/80" : "text-[#8ea0ff]")}>{option.hint}</span>
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-4 rounded-[24px] border border-white/10 bg-[rgb(12,18,42)] p-4">
      <h3 className="mb-3 text-[12px] font-extrabold tracking-[0.16em] text-[#8ea0ff]">{title}</h3>
      {children}
    </section>
  );
}

function Choices<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (id: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-full border px-4 py-2.5 text-left text-[14px] font-extrabold",
              on ? "border-[#9eb0ff] bg-[#2745c7] shadow-[0_0_18px_rgba(39,69,199,0.45)]" : "border-white/10 bg-[#070A16] text-[#d5d8ea]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggles({ values, onToggle }: { values: Record<string, boolean>; onToggle: (label: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(values).map(([label, on]) => (
        <button
          key={label}
          type="button"
          aria-pressed={on}
          onClick={() => onToggle(label)}
          className={cn(
            "rounded-full border px-4 py-2.5 text-[14px] font-extrabold",
            on ? "border-[#9eb0ff] bg-[#2745c7] shadow-[0_0_18px_rgba(39,69,199,0.45)]" : "border-white/10 bg-[#070A16] text-[#d5d8ea]",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-[16px] border border-white/10 bg-white/[0.04] px-3 py-3 text-center">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-3)]">{label}</dt>
      <dd className="mt-1 text-[22px] font-semibold tracking-[-0.03em]" style={{ fontFamily: "var(--display)", ...(color ? { color } : {}) }}>
        {value}
      </dd>
    </div>
  );
}

function LabeledButton({ label, onClick, className, children }: { label: string; onClick: () => void; className: string; children: ReactNode }) {
  return (
    <div className="flex w-24 flex-col items-center gap-2">
      <button type="button" aria-label={label} onClick={onClick} className={cn("grid h-16 w-16 place-items-center rounded-full", className)}>
        {children}
      </button>
      <span className="text-center text-[11px] leading-tight font-medium text-[var(--ink-2)]">{label}</span>
    </div>
  );
}

function stubCollege(name: string): CatalogCollege {
  return {
    name,
    domain: null,
    acceptancePercent: null,
    averageSat: null,
    averageAct: null,
    averageGpa: null,
    tuition: null,
    city: "",
    state: "",
    enrollment: null,
    setting: null,
    schoolType: null,
  };
}
