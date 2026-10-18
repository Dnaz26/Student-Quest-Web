import { useEffect, useState, type ReactNode } from "react";
import {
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
import { ActionButton, Chip, OptionRow, Range, Screen, SearchField, Toggle } from "@/components/ui";
import { ACTIVITY_CATEGORIES, IMPACT_LEVELS, ROLES, categoryLabel, orderedCategories } from "@/onboarding/data";
import { detailBubble, lineBubble } from "@/onboarding/i18n";
import { blankDetail, useOnboarding } from "@/onboarding/store";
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
          enabled={ordered.length > 0}
          onClick={() => push({ step: "activity-lines", category: ordered[0] })}
        >
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3">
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
  const ready = lines.length > 0 || draft.trim().length > 0;

  function commit(nextLines: string[]) {
    update({ activities: { ...profile.activities, [category]: nextLines } });
  }

  function continueNext() {
    const pending = draft.trim();
    const nextLines = pending ? [...lines, pending] : lines;
    if (!nextLines.length) return;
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
      <div className="flex flex-col gap-3">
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
          <button
            type="button"
            aria-label={t("Remove activity")}
            onClick={() => setDraft("")}
            className="grid h-8 w-8 place-items-center rounded-full text-[#9aa0b4]"
          >
            <Minus size={18} />
          </button>
          <input
            value={draft}
            placeholder={t("e.g. Stock Market Club")}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && draft.trim()) {
                event.preventDefault();
                commit([...lines, draft.trim()]);
                setDraft("");
              }
            }}
          />
          <button
            type="button"
            aria-label={t("Add activity")}
            disabled={!draft.trim()}
            onClick={() => {
              if (!draft.trim()) return;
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

function DurationWheel({
  unit,
  value,
  onChange,
  t,
}: {
  unit: "months" | "years";
  value: number;
  onChange: (value: number) => void;
  t: (text: string) => string;
}) {
  const max = unit === "months" ? 12 : 6;
  const items = Array.from({ length: max }, (_, index) => index + 1);
  return (
    <div className="relative mx-2 mt-2 h-[168px]">
      <div className="pointer-events-none absolute inset-x-2 top-1/2 h-11 -translate-y-1/2 rounded-full bg-[#232848]" />
      <div className="wheel relative z-[1] h-full overflow-y-auto">
        <div className="h-[62px]" />
        {items.map((item) => {
          const word = unit === "months" ? (item === 1 ? t("month") : t("months")) : item === 1 ? t("year") : t("years");
          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              className={cn(
                "flex h-11 w-full items-center justify-center text-[16px] font-extrabold",
                item === value ? "text-white" : "text-[#6e7594]",
              )}
            >
              {item} {word}
            </button>
          );
        })}
        <div className="h-[62px]" />
      </div>
    </div>
  );
}

export function ActivityDetailScreen({ category, index }: { category: string; index: number }) {
  const { t, locale, profile, updateDetail, push, back, progress } = useOnboarding();
  const names = profile.activities[category] ?? [];
  const name = names[index];
  const key = `${category}#${index}`;
  const stored = profile.details[key];
  const detail = stored ?? blankDetail();
  const [roleOpen, setRoleOpen] = useState(false);

  useEffect(() => {
    if (!name) back();
  }, [name, back]);

  if (!name) return null;

  function patch(next: Partial<ActivityDetail>) {
    updateDetail(key, { ...detail, ...next });
  }

  function continueNext() {
    const ordered = orderedCategories(profile.categories);
    if (index < names.length - 1) {
      push({ step: "activity-detail", category, index: index + 1 });
      return;
    }
    const categoryIndex = ordered.indexOf(category);
    if (categoryIndex >= 0 && categoryIndex < ordered.length - 1) {
      push({ step: "activity-lines", category: ordered[categoryIndex + 1] });
      return;
    }
    push({ step: "improvement" });
  }

  const ready = Boolean(detail.role && detail.level && detail.impact.trim());

  return (
    <Screen
      header="progress"
      progress={progress ?? 0.98}
      bubble={detailBubble(locale, name)}
      footer={
        <ActionButton enabled={ready} onClick={continueNext}>
          {t("Continue")}
        </ActionButton>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        <div className="card">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1a2454] text-[#3e6ef0]">
              <User size={18} />
            </span>
            <span className="text-[16px] font-extrabold">{t("Role")}</span>
          </div>
          <button type="button" onClick={() => setRoleOpen((open) => !open)} className="field w-full">
            <span className={cn("flex-1 text-left text-[15px] font-bold", detail.role ? "text-white" : "text-[#8e93a8]")}>
              {detail.role ? t(detail.role) : t("Select role")}
            </span>
            <ChevronDown size={18} className="text-[#9aa0b4]" />
          </button>
          {roleOpen ? (
            <div className="menu mt-2 max-h-48 overflow-y-auto">
              {ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    patch({ role });
                    setRoleOpen(false);
                  }}
                >
                  {t(role)}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1a2454] text-[#3e6ef0]">
              <Calendar size={18} />
            </span>
            <span className="text-[16px] font-extrabold">{t("Duration")}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 rounded-full bg-[#0c1228] p-1">
            {(["months", "years"] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => patch({ unit, duration: unit === "months" ? 3 : 1 })}
                className={cn(
                  "h-11 rounded-full text-[15px] font-extrabold",
                  detail.unit === unit ? "bg-[#2745C7] text-white shadow-[0_4px_0_#16308f]" : "text-[#9aa0b8]",
                )}
              >
                {t(unit === "months" ? "Months" : "Years")}
              </button>
            ))}
          </div>
          <DurationWheel unit={detail.unit} value={detail.duration} onChange={(duration) => patch({ duration })} t={t} />
          <div className="mt-2 flex items-center justify-between gap-3 px-1">
            <span className="text-[15px] font-extrabold">{t("I'm still involved")}</span>
            <Toggle
              on={detail.stillInvolved}
              label={t("I'm still involved")}
              onChange={(stillInvolved) => patch({ stillInvolved })}
            />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1a2454] text-[#3e6ef0]">
              <Clock size={18} />
            </span>
            <span className="text-[16px] font-extrabold">{t("Weekly hours")}</span>
          </div>
          <p className="mt-3 text-center text-[16px] font-extrabold text-[#3e6ef0]">
            {detail.hours} {detail.hours === 1 ? t("hr") : t("hrs")}
          </p>
          <Range
            label={t("Weekly hours")}
            min={0}
            max={10}
            value={detail.hours}
            onChange={(hours) => patch({ hours })}
          />
        </div>

        <div className="card">
          <div className="mb-2 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1a2454] text-[#3e6ef0]">
              <Star size={18} />
            </span>
            <span className="text-[16px] font-extrabold">{t("Impact")}</span>
          </div>
          <textarea
            maxLength={140}
            value={detail.impact}
            placeholder={t("e.g. Supervised activities, led a team, organized events")}
            onChange={(event) => patch({ impact: event.target.value.slice(0, 140) })}
            className="area placeholder:text-[14px] placeholder:font-semibold placeholder:text-[#8e93a8]"
          />
          <p className="text-right text-[12px] font-bold text-[#8e93a8]">{detail.impact.length}/140</p>
        </div>

        <div className="card">
          <div className="mb-1 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#1a2454] text-[#3e6ef0]">
              <ChartColumn size={18} />
            </span>
            <span>
              <span className="block text-[16px] font-extrabold">{t("Impact level")}</span>
              <span className="block text-[12px] font-semibold text-[#8e93a8]">{t("Your level of responsibility")}</span>
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {IMPACT_LEVELS.map((level) => (
              <Chip key={level} fit selected={detail.level === level} onClick={() => patch({ level })}>
                {t(level)}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </Screen>
  );
}

export function ImprovementScreen() {
  const { t, profile, update, push, progress } = useOnboarding();
  const rows = [
    ["english", "English"],
    ["math", "Math"],
    ["science", "Science"],
  ] as const;

  return (
    <Screen
      header="progress"
      progress={progress ?? 1}
      bubble={t("How much have you improved in\neach core class since freshman\nyear?")}
      rocket="sm"
      footer={<ActionButton onClick={() => push({ step: "finale" })}>{t("Continue")}</ActionButton>}
    >
      <div className="flex flex-col gap-5 pt-2">
        {rows.map(([key, label]) => (
          <div key={key}>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[16px] font-extrabold">{t(label)}</span>
              <span className="text-[16px] font-extrabold">{profile.improvement[key]}%</span>
            </div>
            <Range
              label={t(label)}
              min={0}
              max={100}
              value={profile.improvement[key]}
              onChange={(value) => update({ improvement: { ...profile.improvement, [key]: value } })}
            />
          </div>
        ))}
      </div>
    </Screen>
  );
}

export function FinaleScreen() {
  const { t, push } = useOnboarding();
  const [count, setCount] = useState(5);
  const [fill, setFill] = useState(34);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setFill(100));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (done) {
        push({ step: "app" });
        return;
      }
      if (count <= 1) setDone(true);
      else setCount((current) => current - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [count, done, push]);

  return (
    <div className="app-bg flex min-h-dvh flex-col items-center justify-center px-8">
      <div className="relative">
        <div className="absolute top-8 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#4c349c]/55 blur-3xl" />
        <img src="/questy.png" alt="Questy" className="questy-bounce relative z-[1] w-[220px]" />
      </div>
      <div className="mt-10 h-2 w-[78%] overflow-hidden rounded-full bg-[#2a2f4a]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#6a4cff] to-[#2745C7]"
          style={{ width: `${fill}%`, transition: "width 5s linear" }}
        />
      </div>
      <p className="mt-6 max-w-[280px] rounded-2xl bg-[#1b213b] px-4 py-3 text-center text-[15px] font-bold text-white">
        {t("Dream schools notice the work you already did.")}
      </p>
      <p className="mt-6 text-[76px] leading-none font-black tracking-[-0.04em] text-white drop-shadow-[0_0_24px_rgba(255,255,255,0.25)]">
        {done ? "✓" : count}
      </p>
      <div className="mt-5 flex items-center gap-3 text-[#7b6cff]">
        {[0, 1, 2].map((star) => (
          <svg key={star} viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
            <path d="M12 0l2.2 8.2L22 12l-7.8 2.2L12 24l-2.2-9.8L2 12l7.8-2.2L12 0z" />
          </svg>
        ))}
      </div>
      {done ? <p className="mt-8 text-[15px] font-bold text-[#8e93a6]">{t("Opening your StudentQuest")}</p> : null}
    </div>
  );
}
