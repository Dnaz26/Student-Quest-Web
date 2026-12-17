import { useEffect, useRef } from "react";
import type { DreamSchoolRecord, Profile } from "@/onboarding/types";
import { useOnboarding } from "@/onboarding/store";
import { admissionChance } from "./admission";
import { lookupCatalogCollege } from "./collegeSearch";
import { getSupabase } from "./supabase";

export const DREAM_SCHOOL_LIMIT = 5;

export function chanceColor(percent: number): string {
  if (percent >= 76) return "text-[#34d399]";
  if (percent >= 40) return "text-[#f5c45c]";
  return "text-[#f88183]";
}

export function schoolChance(acceptancePercent: number | null, overall: number): number | null {
  return admissionChance(acceptancePercent, overall);
}

export function satActBenchmark(school: DreamSchoolRecord | undefined): { low: number; high: number; act: number; label: string } | null {
  const average = school?.averageSat;
  if (average == null || average <= 0) return null;
  const rate = school?.acceptancePercent ?? 100;
  const margin = rate < 10 ? 30 : rate < 20 ? 40 : 55;
  const low = Math.max(400, average - margin);
  const high = Math.min(1600, average + Math.floor(margin / 2));
  const midpoint = Math.round((low + high) / 2);
  const act = Math.min(36, Math.max(1, Math.round((midpoint - 200) / 40)));
  return { low, high, act, label: `${low}—${high}` };
}

function payloadOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

// Preserve click order even when the preceding snapshot is still in flight.
let pendingWrite = Promise.resolve();
export function saveDreamSchools(profile: Profile): Promise<void> {
  if (!profile.signedIn) return Promise.resolve();
  const session = getSupabase().auth.getSession().then(result => result.data.session?.user.id, () => undefined);
  const write = pendingWrite.then(async () => {
    const expected = await session;
    if (!expected) throw Error("session");
    await writeSchools(profile, expected);
  });
  pendingWrite = write.catch(() => undefined);
  return write;
}

async function writeSchools(profile: Profile, expected: string): Promise<void> {
  if (!profile.signedIn) return;
  const { data } = await getSupabase().auth.getUser();
  const userId = data.user?.id;
  if (!userId || expected !== userId) throw Error("session");
  const schools = profile.dreamSchoolRecords;
  const selected = schools.find((school) => school.id === profile.selectedDreamSchoolId) ?? schools[0];
  const first = schools[0];
  const benchmark = satActBenchmark(first);
  const existing = await getSupabase()
    .from("studentquest_tab_snapshots")
    .select("payload")
    .eq("snapshot_key", "target")
    .eq("user_id", userId)
    .maybeSingle();
  if (existing.error) throw Error("target");
  const previous = payloadOf(existing.data?.payload);
  const { error } = await getSupabase().from("studentquest_tab_snapshots").upsert(
    {
      user_id: userId,
      snapshot_key: "target",
      payload: {
        ...previous,
        user_id: userId,
        selected_school_id: selected?.id ?? "",
        school_ids: schools.map((school) => school.id),
        schools: schools.map((school, index) => ({
          sort_order: index,
          institution_id: school.id,
          name: school.name,
          display_name: school.name,
          website_domain: school.domain ?? "",
          acceptance_rate: school.acceptancePercent ?? -1,
          average_sat: school.averageSat ?? 0,
        })),
        school_count: schools.length,
        max_school_count: DREAM_SCHOOL_LIMIT,
        primary_school_id: first?.id ?? "",
        primary_school_name: first?.name ?? "",
        sat_target_low: benchmark?.low ?? 0,
        sat_target_high: benchmark?.high ?? 0,
        act_composite_target: benchmark?.act ?? 0,
        sat_range_label: benchmark?.label ?? "",
        target_applying_early_decision: profile.applyingEarlyDecision,
        target_early_decision_school_id: profile.applyingEarlyDecision ? profile.earlyDecisionSchoolId : "",
      },
    },
    { onConflict: "user_id,snapshot_key" },
  );
  if (error) throw new Error("target");
}

function sameRecords(left: DreamSchoolRecord[], right: DreamSchoolRecord[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function useDreamSchoolSync() {
  const { profile, update } = useOnboarding();
  const profileRef = useRef(profile);
  const updateRef = useRef(update);
  profileRef.current = profile;
  updateRef.current = update;
  const signature = [
    profile.dreamSchools.join("|"),
    profile.dreamSchoolRecords.map((school) => `${school.id}:${school.domain ?? ""}:${school.acceptancePercent ?? ""}:${school.averageSat ?? ""}`).join("|"),
  ].join("::");

  useEffect(() => {
    const profile = profileRef.current;
    const names = profile.dreamSchools.filter((name) => name.trim() && name !== "Undecided");
    const current = profile.dreamSchoolRecords;
    const source =
      current.length > 0
        ? current
        : names.map((name) => ({ id: name, name, domain: null, acceptancePercent: null, averageSat: null }));
    const incomplete = source.some((school) => !school.domain || school.acceptancePercent == null || school.averageSat == null);
    if (!source.length || !incomplete) return undefined;
    let cancel = false;
    void Promise.all(
      source.map(async (school) => {
        if (school.domain && school.acceptancePercent != null && school.averageSat != null) return school;
        try {
          const catalog = await lookupCatalogCollege(school.name);
          if (!catalog) return school;
          return {
            ...school,
            domain: school.domain ?? catalog.domain,
            acceptancePercent: school.acceptancePercent ?? catalog.acceptancePercent,
            averageSat: school.averageSat ?? catalog.averageSat,
          };
        } catch {
          return school;
        }
      }),
    ).then((next) => {
      if (cancel || sameRecords(current, next)) return;
      const profile = profileRef.current;
      const selected = next.some((school) => school.id === profile.selectedDreamSchoolId) ? profile.selectedDreamSchoolId : (next[0]?.id ?? null);
      const filled: Profile = {
        ...profile,
        dreamSchoolRecords: next,
        dreamSchools: next.map((school) => school.name),
        dreamSchool: next[0]?.name ?? null,
        selectedDreamSchoolId: selected,
      };
      updateRef.current({
        dreamSchoolRecords: filled.dreamSchoolRecords,
        dreamSchools: filled.dreamSchools,
        dreamSchool: filled.dreamSchool,
        selectedDreamSchoolId: filled.selectedDreamSchoolId,
      });
      void saveDreamSchools(filled).catch(() => undefined);
    });
    return () => {
      cancel = true;
    };
  }, [signature]);
}
