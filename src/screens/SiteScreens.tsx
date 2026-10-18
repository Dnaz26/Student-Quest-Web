import { useEffect, useState } from "react";
import { Home, Landmark, Plus, Star, Users } from "lucide-react";
import { HomeTab } from "@/screens/HomeTab";
import { DreamSchoolsTab } from "@/screens/DreamSchoolsTab";
import { CounselingTab } from "@/screens/CounselingTab";
import { DiscoverTab } from "@/screens/DiscoverTab";
import { UpdateTab } from "@/screens/UpdateTab";
import { useDreamSchoolSync } from "@/lib/dreamSchools";
import { deliverWeeklyCheckIn, pushInbox, recordMetricSnapshot } from "@/lib/reminders";
import { displayedScores } from "@/lib/scoring";
import { useOnboarding } from "@/onboarding/store";
import { cn } from "@/lib/utils";

type Tab = "home" | "dream" | "questy" | "discover" | "update";

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "dream", label: "Dream Schools", icon: Star },
  { id: "questy", label: "Counseling", icon: Users },
  { id: "discover", label: "Discover", icon: Landmark },
  { id: "update", label: "Metrics", icon: Plus },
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
  useDreamSchoolSync();
  const sheetOpen = homeSheet || dreamSheet;

  return (
    <div className="app-bg min-h-dvh text-white">
      <QuestyWatch />
      <main className={cn("mx-auto w-full px-5 pt-6", tab === "home" || tab === "dream" ? "max-w-[760px]" : "max-w-[1180px]", sheetOpen ? "pb-10" : "pb-28")}>
        {tab === "home" ? <HomeTab setTab={setTab} onSheet={setHomeSheet} /> : null}
        {tab === "dream" ? <DreamSchoolsTab onSheet={setDreamSheet} /> : null}
        {tab === "questy" ? <CounselingTab setTab={setTab} /> : null}
        {tab === "discover" ? <DiscoverTab /> : null}
        {tab === "update" ? <UpdateTab setTab={setTab} /> : null}
      </main>
      {sheetOpen ? null : (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#243056] bg-[#070a16] pb-[env(safe-area-inset-bottom)]" aria-label="StudentQuest">
          <div className="mx-auto grid max-w-[760px] grid-cols-5">
            {TABS.map((item) => {
              const Icon = item.icon;
              const on = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={on ? "page" : undefined}
                  onClick={() => {
                    setTab(item.id);
                    setHomeSheet(false);
                    setDreamSheet(false);
                  }}
                  className={cn("flex flex-col items-center gap-1 px-1 py-3 text-[11px] font-extrabold", on ? "text-white" : "text-[#8e93a6]")}
                >
                  <Icon size={20} className={on ? "text-[#8ea0ff]" : undefined} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

