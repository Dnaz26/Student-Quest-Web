import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import { InstagramIcon, NumberBadge, TikTokIcon, YouTubeIcon } from "@/components/icons";
import { ActionButton, Chip, Screen, SearchField, Toggle } from "@/components/ui";
import {
  ASSETS,
  DISCOVERY,
  GRADES,
  INCOME,
  RACES,
  SCHOOL_TYPES,
  STATES,
} from "@/onboarding/data";
import { useOnboarding } from "@/onboarding/store";
import { cn, formatDob, maskDob, validDob } from "@/lib/utils";

export function DiscoveryScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const icons = {
    tiktok: <TikTokIcon />,
    instagram: <InstagramIcon />,
    youtube: <YouTubeIcon />,
  };
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.3}
      bubble={t("Tap how you discovered us below.")}
      footer={
        <ActionButton enabled={Boolean(profile.discovery)} onClick={() => push({ step: "gender" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
        {DISCOVERY.map((item) => {
          const selected = profile.discovery === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ discovery: item.id })}
              className={cn("option-row", selected && "option-row-on")}
            >
              <span className="grid w-8 place-items-center">{icons[item.id]}</span>
              <span>{t(item.label)}</span>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

export function GenderScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const options = [
    { id: "male" as const, label: "Male", hue: "male" },
    { id: "female" as const, label: "Female", hue: "female" },
  ];
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.42}
      bubble={t("Tap your gender on a card below\nto continue.")}
      footer={
        <ActionButton enabled={Boolean(profile.gender)} onClick={() => push({ step: "grade" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        {options.map((option, index) => {
          const selected = profile.gender === option.id;
          return (
            <button
              key={option.id}
              type="button"
              data-option
              aria-pressed={selected}
              onClick={() => update({ gender: option.id })}
              className={cn("gender-card tilt", `gender-${option.hue}`, selected && "gender-on")}
            >
              <span className="gender-orb">
                <GenderGlyph kind={option.id} />
              </span>
              <span className="relative mt-5 text-[22px] font-semibold tracking-[-0.02em]" style={{ fontFamily: "var(--display)" }}>
                {t(option.label)}
              </span>
              <span className="relative mt-1 text-[12px] text-[var(--ink-3)]">Press {index + 1}</span>
              <span className="gender-check" aria-hidden="true">✓</span>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

/** Crisp, glowing ♂ / ♀ marks drawn as gradient strokes. */
function GenderGlyph({ kind }: { kind: "male" | "female" }) {
  const id = `g-${kind}`;
  const from = kind === "male" ? "#bfe3ff" : "#ffd1ec";
  const to = kind === "male" ? "#3b82f6" : "#c084fc";
  return (
    <svg viewBox="0 0 100 100" className="relative h-[62%] w-[62%] drop-shadow-[0_6px_18px_rgba(0,0,0,.45)]" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      {kind === "male" ? (
        <g fill="none" stroke={`url(#${id})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="42" cy="58" r="22" />
          <path d="M58 42 L80 20 M62 20 H80 V38" />
        </g>
      ) : (
        <g fill="none" stroke={`url(#${id})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="50" cy="38" r="22" />
          <path d="M50 60 V88 M38 76 H62" />
        </g>
      )}
    </svg>
  );
}

export function GradeScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  return (
    <Screen
      header="progress"
      progress={progress ?? 0.52}
      bubble={t("Choose your grade from the\nlist below.")}
      footer={
        <ActionButton enabled={Boolean(profile.grade)} onClick={() => push({ step: "demographics" })}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
        {GRADES.map((grade) => {
          const selected = profile.grade === grade.id;
          return (
            <button
              key={grade.id}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ grade: grade.id })}
              className={cn("option-row", selected && "option-row-on")}
            >
              <NumberBadge n={grade.n} />
              <span>{t(grade.label)}</span>
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

function DobCalendar({ onPick }: { onPick: (value: string) => void }) {
  const [cursor, setCursor] = useState(() => new Date(2010, 0, 1));
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  const start = new Date(year, month, 1).getDay();
  const cells = useMemo(() => {
    const list: Array<number | null> = Array.from({ length: start }, () => null);
    for (let day = 1; day <= days; day += 1) list.push(day);
    return list;
  }, [days, start]);
  const title = cursor.toLocaleString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="card mt-2">
      <div className="mb-3 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} className="grid h-8 w-8 place-items-center">
          <ChevronLeft size={18} />
        </button>
        <span className="text-[14px] font-extrabold">{title}</span>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="grid h-8 w-8 place-items-center">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[12px] font-extrabold text-[#8e93a8]">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, index) =>
          day ? (
            <button
              key={index}
              type="button"
              onClick={() => onPick(formatDob(new Date(year, month, day)))}
              className="grid h-9 place-items-center rounded-full text-[13px] font-extrabold hover:bg-[#2745C7]"
            >
              {day}
            </button>
          ) : (
            <span key={index} />
          ),
        )}
      </div>
    </div>
  );
}

export function DemographicsScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [stateOpen, setStateOpen] = useState(false);
  const [stateQuery, setStateQuery] = useState("");
  const states = STATES.filter((state) => state.toLowerCase().includes(stateQuery.trim().toLowerCase()));
  const ready =
    validDob(profile.dob) &&
    Boolean(profile.schoolType && profile.state && profile.income && profile.assets && profile.race);

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.62}
      bubble={t("Fill out every demographics\nitem below.")}
      footer={
        <ActionButton enabled={ready} onClick={() => push({ step: "dream" })}>
          {t("Continue")}
        </ActionButton>
      }
      overlay={
        stateOpen ? (
          <div className="absolute inset-0 z-30 flex flex-col bg-[#070a16] px-5 pt-[max(12px,env(safe-area-inset-top))]">
            <div className="mb-3 flex items-center gap-2">
              <button type="button" aria-label={t("Back")} onClick={() => setStateOpen(false)} className="grid h-11 w-11 place-items-center">
                <ChevronLeft size={26} />
              </button>
              <SearchField value={stateQuery} onChange={setStateQuery} placeholder={t("Search states")} />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-6">
              {states.map((state) => (
                <button
                  key={state}
                  type="button"
                  onClick={() => {
                    update({ state });
                    setStateOpen(false);
                  }}
                  className="flex h-12 w-full items-center border-b border-[#23284a] text-left text-[16px] font-extrabold"
                >
                  {state}
                </button>
              ))}
            </div>
          </div>
        ) : null
      }
    >
      <div className="flex flex-col gap-5 pb-2">
        <div>
          <label className="sq-label" htmlFor="dob">
            {t("DATE OF BIRTH")}
          </label>
          <label className="field">
            <button type="button" aria-label={t("DATE OF BIRTH")} onClick={() => setCalendarOpen((open) => !open)} className="text-[#d5d8e4]">
              <Calendar size={18} />
            </button>
            <input
              id="dob"
              inputMode="numeric"
              placeholder="XX/XX/XX"
              value={profile.dob}
              onChange={(event) => update({ dob: maskDob(event.target.value) })}
            />
          </label>
          {calendarOpen ? (
            <DobCalendar
              onPick={(value) => {
                update({ dob: value });
                setCalendarOpen(false);
              }}
            />
          ) : null}
        </div>
        <div>
          <p className="sq-label">{t("SCHOOL TYPE")}</p>
          <div className="grid grid-cols-3 gap-2.5">
            {SCHOOL_TYPES.map((type) => (
              <Chip key={type} fit selected={profile.schoolType === type} onClick={() => update({ schoolType: type })}>
                {t(type)}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="sq-label">{t("STATE OF RESIDENCE")}</p>
          <button type="button" onClick={() => setStateOpen(true)} className="field w-full text-left">
            <MapPin size={18} className="text-[#d5d8e4]" />
            <span className={cn("text-[16px] font-bold", profile.state ? "text-white" : "text-[#8e93a8]")}>
              {profile.state ?? t("Select state")}
            </span>
          </button>
        </div>
        <div>
          <p className="sq-label">{t("FAMILY INCOME")}</p>
          <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5">
            {INCOME.map((item) => (
              <Chip key={item} selected={profile.income === item} onClick={() => update({ income: item })}>
                {t(item)}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="sq-label">{t("FAMILY ASSETS VALUE")}</p>
          <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5">
            {ASSETS.map((item) => (
              <Chip key={item} selected={profile.assets === item} onClick={() => update({ assets: item })}>
                {t(item)}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="sq-label">{t("RACE / ETHNICITY")}</p>
          <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5">
            {RACES.map((item) => (
              <Chip key={item} selected={profile.race === item} onClick={() => update({ race: item })}>
                {t(item)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 py-1">
          <p className="text-[16px] leading-tight font-extrabold">{t("Are you a first generation student")}</p>
          <Toggle
            on={profile.firstGen === true}
            label={t("Are you a first generation student")}
            onChange={(firstGen) => update({ firstGen })}
          />
        </div>
      </div>
    </Screen>
  );
}
