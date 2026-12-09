import { welcomeArtwork } from "@/assets/welcomeArtwork";
import { useState } from "react";
import { Briefcase, GraduationCap, Landmark, Minus, Plus } from "lucide-react";
import { CollegeLogo } from "@/components/CollegeLogo";
import { QuestionBadge } from "@/components/icons";
import { ActionButton, OptionRow, Screen, SearchField } from "@/components/ui";
import { MAJORS } from "@/onboarding/data";
import { useCollegeSearch } from "@/lib/useCollegeSearch";
import { useOnboarding } from "@/onboarding/store";
import { cn, digits } from "@/lib/utils";

function LeadingIcon({ name, kind }: { name: string; kind: "school" | "major" }) {
  if (name === "Undecided") return <QuestionBadge />;
  if (kind === "major" && name === "Business Administration") return <Briefcase size={22} />;
  if (kind === "major") return <GraduationCap size={22} />;
  return <Landmark size={22} />;
}

const FEATURED_SCHOOLS = [
  { name: "University of Florida", domain: "ufl.edu", artwork: welcomeArtwork.florida },
  { name: "Harvard University", domain: "harvard.edu", artwork: welcomeArtwork.harvard },
  { name: "Stanford University", domain: "stanford.edu", artwork: welcomeArtwork.stanford },
  { name: "Massachusetts Institute of Technology", domain: "mit.edu", artwork: welcomeArtwork.mit },
  { name: "University of Michigan-Ann Arbor", domain: "umich.edu", artwork: welcomeArtwork.michigan },
  { name: "Princeton University", domain: "princeton.edu", artwork: welcomeArtwork.princeton },
  { name: "University of California-Los Angeles", domain: "ucla.edu" },
  { name: "New York University", domain: "nyu.edu" },
  { name: "University of Pennsylvania", domain: "upenn.edu" },
  { name: "Cornell University", domain: "cornell.edu" },
];

export function DreamScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const { rows: suggestions, settledQuery } = useCollegeSearch(query);
  const trimmed = query.trim();
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.7}
      bubble={t("Search or tap your dream\nschool below.")}
      footer={
        <ActionButton enabled={Boolean(profile.dreamSchool)} onClick={() => push({ step: "major" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
        <SearchField value={query} onChange={setQuery} placeholder={t("Find dream school")} />
        {profile.dreamSchool && <p className="text-sm text-white">Selected: <strong>{profile.dreamSchool}</strong></p>}
        {trimmed ? <div className="onboarding-results">
          {suggestions.map(school => <OptionRow key={school.id} selected={profile.dreamSchool === school.name}
            onClick={() => update({ dreamSchool: school.name, dreamSchools: [school.name] })}
            icon={<CollegeLogo domain={school.domain} className="h-7 w-7 rounded-md" />} label={school.name} />)}
          {suggestions.length === 0 && <p role="status" className="p-3 text-sm text-white/70">{settledQuery === trimmed ? "No schools found. Try the full school name or another search." : "Searching schools…"}</p>}
        </div> : <div className="onboarding-pills" aria-label="Featured schools">
          {FEATURED_SCHOOLS.map(school => <button type="button" key={school.name} aria-pressed={profile.dreamSchool === school.name}
            className={cn("onboarding-pill", profile.dreamSchool === school.name && "onboarding-pill-on")}
            onClick={() => update({ dreamSchool: school.name, dreamSchools: [school.name] })}>
            {school.artwork ? <img src={school.artwork} alt="" width={28} height={28} /> : <CollegeLogo domain={school.domain} className="h-7 w-7" />}{school.name}
          </button>)}
          <button type="button" className={cn("onboarding-pill", profile.dreamSchool === "Undecided" && "onboarding-pill-on")} aria-pressed={profile.dreamSchool === "Undecided"} onClick={() => update({ dreamSchool: "Undecided", dreamSchools: [] })}><QuestionBadge />Undecided</button>
        </div>}
      </div>
    </Screen>
  );
}

export function MajorScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const majors = [...MAJORS.filter(m => m !== "Undecided"), "Undecided"].filter((major) => t(major).toLowerCase().includes(needle) || major.toLowerCase().includes(needle));
  const custom = needle.length > 1 && !MAJORS.some((major) => major.toLowerCase() === needle);
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.76}
      bubble={t("Find or enter your intended\nmajor below.")}
      footer={
        <ActionButton enabled={Boolean(profile.major)} onClick={() => push({ step: "classes" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
        <SearchField value={query} onChange={setQuery} placeholder={t("Find majors")} />
        {profile.major && <p className="text-sm text-white">Selected: <strong>{profile.major}</strong></p>}
        <div className={needle ? "onboarding-results" : "onboarding-pills"} aria-label="Majors">
        {majors.map(major => <button type="button" key={major} aria-pressed={profile.major === major}
          className={cn("onboarding-pill", profile.major === major && "onboarding-pill-on")}
          onClick={() => update({ major })}><LeadingIcon name={major} kind="major" />{t(major)}</button>)}
        </div>
        {custom ? (
          <OptionRow
            selected={profile.major === query.trim()}
            onClick={() => update({ major: query.trim() })}
            icon={<GraduationCap size={22} />}
            label={query.trim()}
          />
        ) : null}
      </div>
    </Screen>
  );
}

export { ClassesScreen, APCoursesScreen } from "./CourseScreens";

export function ScoresScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const sat = Number(profile.sat);
  const act = Number(profile.act);
  const satValid = profile.sat.length > 0 && sat >= 400 && sat <= 1600;
  const actValid = profile.act.length > 0 && act >= 1 && act <= 36;
  const satError = profile.sat.length > 0 && !satValid;
  const actError = profile.act.length > 0 && !actValid;
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.87}
      bubble={t("Just enter your SAT or ACT\nsuperscore.")}
      footer={
        <ActionButton enabled={profile.testOptional || ((satValid || actValid) && !satError && !actError)} onClick={() => push({ step: "recommendations" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
        <label className="field">
          <input
            className="caps"
            inputMode="numeric"
            aria-label={t("SAT SUPERSCORE")}
            placeholder={t("SAT SUPERSCORE")}
            value={profile.sat}
            onChange={(event) => update({ sat: digits(event.target.value, 4), testOptional: false })}
          />
        </label>
        {satError ? <p className="text-[12px] font-bold text-[#ff8d8d]">{t("Enter a score from 400 to 1600")}</p> : null}
        <label className="field">
          <input
            className="caps"
            inputMode="numeric"
            aria-label={t("ACT SUPERSCORE")}
            placeholder={t("ACT SUPERSCORE")}
            value={profile.act}
            onChange={(event) => update({ act: digits(event.target.value, 2), testOptional: false })}
          />
        </label>
        <label className="flex items-center gap-3 text-white"><input type="checkbox" checked={profile.testOptional ?? false} onChange={(event) => update({ testOptional: event.target.checked })} />Apply without SAT/ACT scores (use test-optional scoring)</label>
        {actError ? <p className="text-[12px] font-bold text-[#ff8d8d]">{t("Enter a score from 1 to 36")}</p> : null}
      </div>
    </Screen>
  );
}

export { RecommendationsScreen } from "./EvidenceScreens";
