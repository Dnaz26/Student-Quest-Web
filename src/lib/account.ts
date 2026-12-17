import { recomputeScores, scoringInputs, SCORE_VERSION } from "./scoring";
import { tierFor } from "./rank";
import { initialProfile, emptyMetrics, isLocale, type BillingCycle, type DreamSchoolRecord, type Frame, type Locale, type PhotoFrame, type Profile, type SavedScores } from "@/onboarding/types";
import { cleanDomain } from "./collegeSearch";
import { readPhotoFrame } from "./photoFrame";
import { getSupabase } from "./supabase";

export type AccountView = {
  scoringInputs?: Partial<Profile>;
  metrics?: Profile["metrics"];
  favorites?: string[];
  earlyDecisionSchoolId?: string;
  finished: boolean;
  username: string;
  major: string;
  grade: string;
  rank: string;
  scores: SavedScores;
  dreamSchools: string[];
  dreamSchoolRecords: DreamSchoolRecord[];
  selectedDreamSchoolId: string | null;
  fullName: string;
  highSchool: string;
  gpaUnweighted: string;
  gpaWeighted: string;
  sat: string;
  act: string;
  photo: string;
  photoFrame: PhotoFrame;
  pro: boolean;
  promoWolves: boolean;
  renewalCancelled: boolean;
  downgradeAt: string | null;
  billingCycle: BillingCycle | null;
  memberSince: string | null;
  language: Locale | null;
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function score(value: unknown): number {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  return Number.isFinite(number) ? Math.round(number) : 0;
}

function payloadOf(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function photoUrl(value: unknown): string {
  const raw = text(value);
  if (!raw) return "";
  if (raw.startsWith("data:")) return raw;
  return `data:image/jpeg;base64,${raw}`;
}

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.split(/\s+/).filter(Boolean);
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
}

function finite(value: unknown): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  return Number.isFinite(number) ? number : null;
}

function dreamSchoolRecords(target: Record<string, unknown>, onboardingDream: string): DreamSchoolRecord[] {
  const schools = Array.isArray(target.schools) ? target.schools : [];
  const records: DreamSchoolRecord[] = [];
  for (const school of schools) {
    if (!school || typeof school !== "object") continue;
    const row = school as Record<string, unknown>;
    const name = text(row.name) || text(row.display_name);
    if (!name || records.some((item) => item.name === name)) continue;
    const rate = finite(row.acceptance_rate);
    const sat = finite(row.average_sat);
    records.push({
      id: text(row.institution_id) || name,
      name,
      domain: cleanDomain(text(row.website_domain)),
      acceptancePercent: rate != null && rate < 0 ? null : rate,
      averageSat: sat != null && sat > 0 ? Math.round(sat) : null,
    });
  }
  const primary = text(target.primary_school_name);
  if (records.length === 0 && primary) records.push({ id: text(target.primary_school_id) || primary, name: primary, domain: null, acceptancePercent: null, averageSat: null });
  if (!Array.isArray(target.schools) && records.length === 0 && onboardingDream && onboardingDream !== "Undecided") {
    records.push({ id: onboardingDream, name: onboardingDream, domain: null, acceptancePercent: null, averageSat: null });
  }
  return records;
}

async function readSubscription(): Promise<{ active?: boolean; plan?: string } | null> {
  // Tolerates the table not existing yet (migration not run).
  const { data, error } = await getSupabase().from("subscriptions").select("active, plan").maybeSingle();
  return error ? null : (data as { active?: boolean; plan?: string } | null);
}

export async function loadAccount(): Promise<AccountView> {
  const { data, error } = await getSupabase()
    .from("studentquest_tab_snapshots")
    .select("snapshot_key, payload")
    .in("snapshot_key", ["onboarding", "home", "target", "update", "discover"]);
  if (error) throw new Error("snapshots");

  const rows = (data ?? []) as { snapshot_key: string; payload: unknown }[];
  const onboarding = payloadOf(rows.find((row) => row.snapshot_key === "onboarding")?.payload);
  const home = payloadOf(rows.find((row) => row.snapshot_key === "home")?.payload);
  const target = payloadOf(rows.find((row) => row.snapshot_key === "target")?.payload);
  const metricData = payloadOf(rows.find((row) => row.snapshot_key === "update")?.payload);
  // Written only by the Stripe webhook (service role); the browser cannot set it.
  const billing = await readSubscription();
  const stripeActive = billing?.active === true;
  const stripeCycle = text(billing?.plan);
  const records = dreamSchoolRecords(target, text(onboarding.dream_school));
  const selected = text(target.selected_school_id);
  const favorites = payloadOf(rows.find(row => row.snapshot_key === "discover")?.payload).favorites;
  const early = text(target.target_early_decision_school_id);
  const ends = timeValue(home.premium_access_ends_at);
  const renewalCancelled = home.premium_renewal_cancelled === true;
  const promoWolves = text(home.promo_redeemed).toLowerCase() === "wolves";
  const ended = renewalCancelled && ends != null && new Date(ends).getTime() <= Date.now();
  const cycle = text(home.premium_billing_cycle);
  const language = text(home.welcome_language_code);

  return {
    scoringInputs: (home.scoring_inputs ?? metricData.scoring_inputs ?? {
      ...(Array.isArray(metricData.classes) ? { classes: metricData.classes } : {}),
      ...(Array.isArray(metricData.activity_cards) ? { activityCards: metricData.activity_cards } : {}),
      ...(Array.isArray(metricData.letters) ? { letters: metricData.letters } : {}),
      ...(Array.isArray(metricData.essay_ratings) ? { essayRatings: metricData.essay_ratings } : {}),
    }) as Partial<Profile>,
    metrics: metricData.metrics as Profile["metrics"] | undefined,
    finished: onboarding.has_finished_post_signup_onboarding === true || home.onboarding_complete === true,
    username: text(home.username),
    major: text(home.selected_major),
    grade: text(home.grade_choice),
    rank: text(home.rank_tier),
    scores: {
      overall: score(home.overall_ovr),
      academics: score(home.academics_score),
      testing: score(home.testing_score),
      activities: score(home.extracurriculars_score),
      essay: score(home.essay_score),
      recommendations: score(home.recommendations_score),
      improvement: score(home.improvement_score),
    },
    dreamSchools: records.map((school) => school.name),
    dreamSchoolRecords: records,
    favorites: Array.isArray(favorites) ? favorites.filter((v): v is string => typeof v === "string") : records.map(s => s.name),
    earlyDecisionSchoolId: target.target_applying_early_decision && records.some(s => s.id === early) ? early : "",
    selectedDreamSchoolId: records.some((school) => school.id === selected) ? selected : (records[0]?.id ?? null),
    fullName: text(home.full_name),
    highSchool: text(home.high_school),
    gpaUnweighted: text(home.gpa_unweighted),
    gpaWeighted: text(home.gpa_weighted),
    sat: text(home.sat_total_score),
    act: text(home.act_composite_score),
    photo: photoUrl(home.avatar_base64),
    photoFrame: readPhotoFrame(home.avatar_frame),
    pro: stripeActive || (!ended && (text(home.account_plan).toLowerCase() === "pro" || promoWolves)),
    promoWolves: !ended && promoWolves,
    renewalCancelled: !ended && renewalCancelled,
    downgradeAt: ended ? null : ends,
    billingCycle: [stripeCycle, cycle].find((value): value is BillingCycle => value === "daily" || value === "monthly" || value === "yearly") ?? null,
    memberSince: timeValue(home.premium_member_since),
    language: isLocale(language) ? language : null,
  };
}

function timeValue(value: unknown): string | null {
  if (typeof value === "number" && value > 0) return new Date(value > 10_000_000_000 ? value : value * 1000).toISOString();
  const raw = text(value);
  if (!raw) return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 1_000_000_000) {
    return new Date(asNumber > 10_000_000_000 ? asNumber : asNumber * 1000).toISOString();
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function profileFromAccount(account: AccountView): Partial<Profile> {
  const names = splitName(account.fullName);
  return {
    metrics: account.metrics ?? emptyMetrics(),
    signedIn: true,
    name: account.fullName,
    firstName: names.firstName,
    lastName: names.lastName,
    username: account.username,
    major: account.major || null,
    school: account.highSchool,
    photo: account.photo,
    photoFrame: account.photoFrame,
    pro: account.pro,
    promoWolves: account.promoWolves,
    renewalCancelled: account.renewalCancelled,
    downgradeAt: account.downgradeAt,
    billingCycle: account.billingCycle,
    memberSince: account.memberSince,
    ...(account.language ? { languageCode: account.language } : {}),
    rankTier: account.rank,
    savedScores: account.scores,
    finished: account.finished,
    dreamSchool: account.dreamSchools[0] ?? null,
    dreamSchools: account.dreamSchools,
    dreamSchoolRecords: account.dreamSchoolRecords,
    selectedDreamSchoolId: account.selectedDreamSchoolId,
    favorites: account.favorites ?? account.dreamSchools,
    earlyDecisionSchoolId: account.earlyDecisionSchoolId ?? "",
    applyingEarlyDecision: !!account.earlyDecisionSchoolId,
    ...scoringInputs({ ...initialProfile, grade: account.grade || null, sat: account.sat, act: account.act, gpaUnweighted: account.gpaUnweighted, gpaWeighted: account.gpaWeighted, ...account.scoringInputs }),
    ...(account.metrics ? { metrics: account.metrics } : {}),
  };
}

export function framesForAccount(account: AccountView): Frame[] {
  return account.finished ? [{ step: "app" }] : [{ step: "welcome" }, { step: "discovery" }];
}

export async function signInWithEmail(email: string, password: string): Promise<AccountView> {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return loadAccount();
}

export async function saveHomeProfile(profile: Profile): Promise<void> {
  if (!profile.signedIn) return;
  const { data } = await getSupabase().auth.getUser();
  const userId = data.user?.id;
  if (!userId) throw new Error("Sign in again to save your profile.");
  const scores = recomputeScores(profile);
  const { error } = await getSupabase().from("studentquest_tab_snapshots").upsert(
    {
      user_id: userId,
      snapshot_key: "home",
      payload: {
        user_id: userId,
        full_name: profile.name,
        username: profile.username,
        selected_major: profile.major ?? "",
        grade_choice: profile.grade ?? "",
        high_school: profile.school,
        onboarding_complete: profile.finished,
        scoring_version: SCORE_VERSION,
        scoring_inputs: scoringInputs(profile),
        overall_ovr: scores.overall,
        academics_score: scores.academics,
        testing_score: scores.testing,
        extracurriculars_score: scores.activities,
        essay_score: scores.essay,
        recommendations_score: scores.recommendations,
        improvement_score: scores.improvement,
        rank_tier: tierFor(scores.overall).name,
        gpa_unweighted: profile.gpaUnweighted,
        gpa_weighted: profile.gpaWeighted,
        sat_total_score: profile.sat,
        act_composite_score: profile.act,
        account_plan: profile.pro || profile.promoWolves ? "Pro" : "Free",
        promo_redeemed: profile.promoWolves ? "Wolves" : "",
        premium_billing_cycle: profile.billingCycle ?? "",
        premium_member_since: profile.memberSince ?? "",
        premium_renewal_cancelled: profile.renewalCancelled,
        premium_access_ends_at: profile.downgradeAt ?? "",
        welcome_language_code: profile.languageCode,
        avatar_base64: profile.photo,
        avatar_frame: profile.photoFrame,
      },
    },
    { onConflict: "user_id,snapshot_key" },
  );
  if (error) throw error;
}
