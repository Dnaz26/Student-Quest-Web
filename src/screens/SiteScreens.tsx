import { useEffect, useMemo, useState } from "react";
import { Home, Landmark, Maximize2, Minimize2, Plus, Search, Star, Users } from "lucide-react";
import { HomeTab } from "@/screens/HomeTab";
import { DreamSchoolsTab } from "@/screens/DreamSchoolsTab";
import { CounselingTab } from "@/screens/CounselingTab";
import { DiscoverTab } from "@/screens/DiscoverTab";
import { UpdateTab } from "@/screens/UpdateTab";
import { CommandBar, type CommandItem } from "@/components/CommandBar";
import { useDreamSchoolSync } from "@/lib/dreamSchools";
import { deliverWeeklyCheckIn, pushInbox, recordMetricSnapshot } from "@/lib/reminders";
import { displayedScores } from "@/lib/scoring";
import { useOnboarding } from "@/onboarding/store";
import { cn } from "@/lib/utils";

type Tab = "home" | "dream" | "questy" | "discover" | "update";

const TABS: { id: Tab; label: string; icon: typeof Home; keywords: string }[] = [
  { id: "home", label: "Home", icon: Home, keywords: "dashboard overview profile ovr" },
  { id: "dream", label: "Dream Schools", icon: Star, keywords: "colleges schools list target reach" },
  { id: "questy", label: "Counseling", icon: Users, keywords: "questy chat ask advice tools" },
  { id: "discover", label: "Discover", icon: Landmark, keywords: "search explore find school" },
  { id: "update", label: "Metrics", icon: Plus, keywords: "update grades scores activities" },
];

function QuestyWatch() {
  const { profile } = useOnboarding();
  const scores = displayedScores(profile);
  const signature = `${scores.overall}|${scores.academics}|${scores.testing}|${scores.activities}`;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const alert = recordMetricSnapshot({
        ovr: scores.overall,
        academics: scores.academics,
        testing: scores.testing,
        extracurriculars: scores.activities,
      });
      if (alert) pushInbox({ title: alert.title, body: alert.body, tab: "questy" });
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [signature, scores.overall, scores.academics, scores.testing, scores.activities]);
  useEffect(() => {
    deliverWeeklyCheckIn(new Date());
  }, []);
  return null;
}

export function SiteScreen() {
  const [tab, setTab] = useState<Tab>("home");
  const [homeSheet, setHomeSheet] = useState(false);
  const [dreamSheet, setDreamSheet] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const { profile } = useOnboarding();
  useDreamSchoolSync();
  const sheetOpen = homeSheet || dreamSheet;

  function toggleFocusMode() {
    if (focusMode) {
      setFocusMode(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      return;
    }
    setFocusMode(true);
    const request = document.documentElement.requestFullscreen?.();
    void request?.catch(() => {});
  }

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setFocusMode(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (typing || event.repeat) return;
      if (event.key.toLowerCase() === "f" && event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey && window.matchMedia("(min-width: 768px)").matches) {
        event.preventDefault();
        toggleFocusMode();
      } else if (event.key === "Escape" && focusMode && !document.querySelector('[role="dialog"]')) {
        toggleFocusMode();
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [focusMode]);

  const commands = useMemo<CommandItem<Tab>[]>(
    () =>
      TABS.map((item, position) => {
        const Icon = item.icon;
        return {
          id: item.id,
          label: item.label,
          hint: String(position + 1),
          icon: <Icon size={17} strokeWidth={1.75} />,
          keywords: item.keywords,
        };
      }),
    [],
  );

  function go(next: Tab) {
    setTab(next);
    setHomeSheet(false);
    setDreamSheet(false);
  }

  const scores = displayedScores(profile);

  return (
    <div className="app-bg min-h-dvh text-[var(--ink)]">
      <QuestyWatch />

      {/* Desktop: left glass side panel */}
      <aside className={cn("side-panel fixed inset-y-3 left-3 z-30 hidden w-[256px] flex-col rounded-[28px] p-4", !focusMode && "md:flex", tab === "home" && "sq-home-sidebar")} aria-label="StudentQuest">
        <div className="flex items-center gap-3 px-2 pb-6 pt-2">
          <span className="agent-orb relative grid h-10 w-10 place-items-center rounded-[14px]">
            <img src="/questy.png" alt="" className="w-7" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[17px] font-semibold tracking-[-0.02em]" style={{ fontFamily: "var(--display)" }}>StudentQuest</p>
            <p className="text-[11px] text-[var(--ink-3)]">College, planned</p>
          </div>
          <button type="button" onClick={toggleFocusMode} aria-label="Enter focus mode" title="Focus mode (Shift+F)" className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-white/15 text-[var(--ink-2)] transition hover:border-blue-400 hover:bg-blue-500/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300">
            <Maximize2 size={16} />
          </button>
        </div>

        <button type="button" onClick={() => setCommandOpen(true)} className="side-search mb-5 flex h-11 items-center gap-2.5 rounded-[14px] px-3 text-[13px] text-[var(--ink-3)]">
          <Search size={15} />
          <span className="flex-1 text-left">Jump to…</span>
          <span className="kbd">/</span>
        </button>

        <nav className="flex flex-col gap-1">
          {TABS.map((item, position) => {
            const Icon = item.icon;
            const on = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={on ? "page" : undefined}
                onClick={() => go(item.id)}
                className={cn("side-item group", on && "side-item-on")}
              >
                <span className="side-icon">
                  <Icon size={17} strokeWidth={on ? 2.1 : 1.7} />
                </span>
                <span className="flex-1 text-left">{item.label}</span>
                <span className="kbd opacity-0 transition-opacity group-hover:opacity-100">{position + 1}</span>
              </button>
            );
          })}
        </nav>

        {tab === "home" ? null : <div className="mt-auto">
          <button type="button" onClick={() => go("questy")} className="side-card w-full rounded-[20px] p-4 text-left">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent-c)]">Your OVR</p>
            <div className="mt-1 flex items-end justify-between">
              <span className="text-[36px] font-bold leading-none tracking-[-0.04em]" style={{ fontFamily: "var(--display)" }}>{scores.overall}</span>
              <span className="text-[11px] text-[var(--ink-3)]">Ask Questy how to raise it →</span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="progress-fill h-full rounded-full" style={{ width: `${scores.overall}%` }} />
            </div>
          </button>
        </div>}
      </aside>

      {focusMode ? (
        <button type="button" onClick={toggleFocusMode} aria-label="Exit focus mode" title="Exit focus mode (Shift+F or Escape)" className="fixed left-4 top-4 z-50 grid h-11 w-11 place-items-center rounded-md border border-blue-300/60 bg-[#0b1c4a]/95 text-white shadow-[0_0_18px_rgba(47,107,255,.45)] transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300">
          <Minimize2 size={19} />
        </button>
      ) : null}

      <main
        className={cn(
          "mx-auto w-full px-5 pt-8 md:pr-8",
          focusMode ? "md:pl-[76px] md:max-w-none" : "md:pl-[292px]",
          !focusMode && (tab === "home" ? "md:max-w-[1720px]" : tab === "dream" ? "md:max-w-[1100px]" : "md:max-w-[1440px]"),
          sheetOpen ? "pb-10" : "pb-36 md:pb-12",
        )}
      >
        <div key={tab} className="tab-in">
          {tab === "home" ? <HomeTab setTab={setTab} onSheet={setHomeSheet} /> : null}
          {tab === "dream" ? <DreamSchoolsTab onSheet={setDreamSheet} /> : null}
          {tab === "questy" ? <CounselingTab setTab={setTab} /> : null}
          {tab === "discover" ? <DiscoverTab /> : null}
          {tab === "update" ? <UpdateTab setTab={setTab} /> : null}
        </div>
      </main>

      <CommandBar items={commands} onPick={go} open={commandOpen} onOpenChange={setCommandOpen} />

      {/* Phones: floating glass dock */}
      {sheetOpen ? null : (
        <nav className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-30 flex justify-center px-4 md:hidden" aria-label="StudentQuest">
          <div className="dock flex w-full max-w-[560px] items-center gap-1">
            {TABS.map((item) => {
              const Icon = item.icon;
              const on = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  aria-label={item.label}
                  onClick={() => go(item.id)}
                  className={cn(
                    "flex h-14 flex-1 items-center justify-center rounded-full transition-all duration-300",
                    on ? "bg-[linear-gradient(135deg,rgba(47,107,255,.55),rgba(108,156,255,.2))] text-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,.25)]" : "text-[var(--ink-3)]",
                  )}
                >
                  <Icon size={19} strokeWidth={on ? 2 : 1.6} />
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
