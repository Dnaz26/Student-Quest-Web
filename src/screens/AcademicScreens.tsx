import { useRef, useState } from "react";
import { Briefcase, CloudUpload, GraduationCap, Landmark, Minus, Plus } from "lucide-react";
import { CollegeLogo } from "@/components/CollegeLogo";
import { QuestionBadge } from "@/components/icons";
import { ActionButton, OptionRow, Screen, SearchField } from "@/components/ui";
import { CLASS_CATALOG, LETTER_GRADES, MAJORS } from "@/onboarding/data";
import { useCollegeSuggestions } from "@/lib/useCollegeSearch";
import { useOnboarding } from "@/onboarding/store";
import { cn, digits } from "@/lib/utils";

function LeadingIcon({ name, kind }: { name: string; kind: "school" | "major" }) {
  if (name === "Undecided") return <QuestionBadge />;
  if (kind === "major" && name === "Business Administration") return <Briefcase size={22} />;
  if (kind === "major") return <GraduationCap size={22} />;
  return <Landmark size={22} />;
}

export function DreamScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const suggestions = useCollegeSuggestions(query);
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
        {trimmed ? (
          suggestions.map((school) => (
            <OptionRow
              key={school.id}
              selected={profile.dreamSchool === school.name}
              onClick={() => update({ dreamSchool: school.name, dreamSchools: [school.name] })}
              icon={school.domain ? <CollegeLogo domain={school.domain} className="h-7 w-7 rounded-md" /> : <Landmark size={22} />}
              label={school.name}
            />
          ))
        ) : (
          <OptionRow
            selected={profile.dreamSchool === "Undecided"}
            onClick={() => update({ dreamSchool: "Undecided", dreamSchools: [] })}
            icon={<QuestionBadge />}
            label={t("Undecided")}
          />
        )}
      </div>
    </Screen>
  );
}

export function MajorScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const majors = MAJORS.filter((major) => t(major).toLowerCase().includes(needle) || major.toLowerCase().includes(needle));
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
        {majors.map((major) => (
          <OptionRow
            key={major}
            selected={profile.major === major}
            onClick={() => update({ major })}
            icon={<LeadingIcon name={major} kind="major" />}
            label={t(major)}
          />
        ))}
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

export function ClassesScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const needle = query.trim().toLowerCase();
  const matches = needle ? CLASS_CATALOG.filter((item) => item.toLowerCase().includes(needle)).slice(0, 6) : [];

  function writeSlot(index: number, patch: Partial<{ name: string; grade: string }>) {
    const classes = profile.classes.map((slot, slotIndex) => (slotIndex === index ? { ...slot, ...patch } : slot));
    update({ classes });
  }

  function fillFirstEmpty(name: string) {
    const index = editing ?? profile.classes.findIndex((slot) => !slot.name);
    const target = index === -1 ? 0 : index;
    writeSlot(target, { name });
    setEditing(target);
    setQuery("");
  }

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.82}
      bubble={t("Search or tap a slot below to add\nyour classes.")}
      footer={<ActionButton onClick={() => push({ step: "scores" })}>{t("Continue")}</ActionButton>}
    >
      <div className="flex flex-col gap-3">
        <SearchField value={query} onChange={setQuery} placeholder={t("Search for a class")} />
        {matches.length > 0 ? (
          <div className="menu">
            {matches.map((item) => (
              <button key={item} type="button" onClick={() => fillFirstEmpty(item)}>
                {item}
              </button>
            ))}
          </div>
        ) : null}
        <p className="mt-1 text-[12px] font-extrabold tracking-[0.08em] text-[#8b93b8]">{t("YOUR CLASSES")}</p>
        <button type="button" className="class-slot" onClick={() => fileRef.current?.click()}>
          <span className="flex items-center gap-3">
            <CloudUpload size={22} />
            <span>
              <span className="block text-[16px] font-extrabold">{t("Upload Schedule")}</span>
              {profile.scheduleName ? <span className="block text-[13px] font-semibold text-[#c5c8d6]">{profile.scheduleName}</span> : null}
            </span>
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) update({ scheduleName: file.name });
          }}
        />
        {profile.classes.map((slot, index) => {
          const open = editing === index;
          const filled = Boolean(slot.name);
          return (
            <div key={index} className="class-slot">
              <button type="button" className="flex w-full gap-3 text-left" onClick={() => setEditing(open ? null : index)}>
                <span className="mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full bg-[#6a7090]" />
                <span>
                  <span className="block text-[16px] font-extrabold">
                    {t("Class")} {index + 1}
                  </span>
                  <span className="block text-[13px] font-semibold text-[#8e93a8]">
                    {filled ? `${slot.name}${slot.grade ? ` · ${slot.grade}` : ""}` : t("Type a class, then enter the grade")}
                  </span>
                </span>
              </button>
              {open ? (
                <div className="mt-3 flex flex-col gap-3">
                  <label className="field">
                    <input
                      aria-label={`${t("Class")} ${index + 1}`}
                      value={slot.name}
                      placeholder={t("Search for a class")}
                      onChange={(event) => writeSlot(index, { name: event.target.value })}
                    />
                  </label>
                  <div className="no-scrollbar flex gap-2 overflow-x-auto">
                    {LETTER_GRADES.map((grade) => (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => writeSlot(index, { grade })}
                        className={cn("chip", slot.grade === grade && "chip-on")}
                      >
                        {grade}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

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
        <ActionButton enabled={(satValid || actValid) && !satError && !actError} onClick={() => push({ step: "recommendations" })}>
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
            onChange={(event) => update({ sat: digits(event.target.value, 4) })}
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
            onChange={(event) => update({ act: digits(event.target.value, 2) })}
          />
        </label>
        {actError ? <p className="text-[12px] font-bold text-[#ff8d8d]">{t("Enter a score from 1 to 36")}</p> : null}
      </div>
    </Screen>
  );
}

export function RecommendationsScreen() {
  const { t, profile, update, push, progress } = useOnboarding();

  function setCount(count: number) {
    const next = Math.min(5, Math.max(1, count));
    update({
      recCount: next,
      recs: Array.from({ length: next }, (_, index) => profile.recs[index] ?? ""),
    });
  }

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.9}
      bubble={t("Choose how many\nrecommendations you want, then\nenter each name.")}
      footer={
        <div className="flex flex-col gap-3">
          <button type="button" onClick={() => push({ step: "activities" })} className="py-1 text-[16px] font-bold text-[#9aa0b4]">
            {t("Skip")}
          </button>
          <ActionButton onClick={() => push({ step: "activities" })}>{t("Continue")}</ActionButton>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="text-[18px] font-extrabold">{t("How many")}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="-"
              onClick={() => setCount(profile.recCount - 1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-[#2745C7] text-white"
            >
              <Minus size={18} strokeWidth={3} />
            </button>
            <span className="w-4 text-center text-[20px] font-black">{profile.recCount}</span>
            <button
              type="button"
              aria-label="+"
              onClick={() => setCount(profile.recCount + 1)}
              className="grid h-9 w-9 place-items-center rounded-full bg-[#2745C7] text-white"
            >
              <Plus size={18} strokeWidth={3} />
            </button>
          </div>
        </div>
        {profile.recs.map((note, index) => (
          <div key={index} className="rounded-[20px] border border-[#2a3360] bg-[#171c36] p-4">
            <p className="text-[16px] font-extrabold">
              {t("Recommender")} {index + 1}
            </p>
            <textarea
              value={note}
              onChange={(event) => {
                const recs = profile.recs.map((item, itemIndex) => (itemIndex === index ? event.target.value : item));
                update({ recs });
              }}
              placeholder={t(
                "Ex: She taught me AP Biology for two years\nEx: I led lab groups and she saw me help classmates catch up",
              )}
              className="area mt-2 placeholder:text-[13px] placeholder:font-semibold placeholder:whitespace-pre-line placeholder:text-[#8e93a8]"
            />
          </div>
        ))}
      </div>
    </Screen>
  );
}
