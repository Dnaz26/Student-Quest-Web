import type { DiscoverFilters, Profile } from "@/onboarding/types";
import { MAJORS } from "@/onboarding/data";
import { admissionChance, ADMISSION_LABEL } from "@/lib/admission";
import { collegeSearchAlias, type CatalogCollege } from "@/lib/collegeSearch";
import { getSupabase } from "@/lib/supabase";

export const DISCOVER_PILLS = ["Fun", "For You", "Reach", "Target", "Safety", "Favorites", "Search"] as const;
export type DiscoverPill = (typeof DISCOVER_PILLS)[number];
export type RankedList = "forYou" | "safety" | "target" | "reach";
export type ChanceBand = "Reach" | "Target" | "Safety";

export const TUITION_CAP = 80_000;
export const DISTANCE_ANY = 2_500;
export const DAILY_LOOK_LIMIT = 25;

export const COMMON_MAJORS = [
  "Business Administration",
  "Computer Science",
  "Psychology",
  "Biology",
  "Mechanical Engineering",
];

const MAJOR_CATALOG = Array.from(new Set([...COMMON_MAJORS, ...MAJORS.filter((major) => major !== "Undecided")]));

export const CAMPUS_LIFE = [
  "Big Sports School",
  "Greek Life",
  "Entrepreneurship",
  "Research Focused",
  "Party Scene",
  "Religious Campus",
  "Diverse Campus",
  "Quiet Campus",
] as const;

const REGION_STATES: Record<Exclude<DiscoverFilters["region"], "any" | "International">, string[]> = {
  Northeast: ["CT", "ME", "MA", "NH", "RI", "VT", "NJ", "NY", "PA"],
  Southeast: ["AL", "AR", "DE", "DC", "FL", "GA", "KY", "LA", "MD", "MS", "NC", "SC", "TN", "VA", "WV"],
  Midwest: ["IL", "IN", "IA", "KS", "MI", "MN", "MO", "NE", "ND", "OH", "SD", "WI"],
  Southwest: ["AZ", "NM", "OK", "TX"],
  "West Coast": ["AK", "CA", "HI", "NV", "OR", "WA"],
};

const OTHER_STATES = ["CO", "ID", "MT", "UT", "WY"];

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts",
  MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia",
  WI: "Wisconsin", WY: "Wyoming",
};

const NAME_TO_ABBREV = Object.fromEntries(Object.entries(STATE_NAMES).map(([abbrev, name]) => [name.toLowerCase(), abbrev]));

const SHARES: Record<RankedList, { fit: number; chance: number }> = {
  forYou: { fit: 0.3, chance: 0.7 }, safety: { fit: 0.3, chance: 0.7 },
  target: { fit: 0.3, chance: 0.7 }, reach: { fit: 0.3, chance: 0.7 },
};

type FunPattern = { includes: string[]; excludes: string[]; selective: boolean };

const FUN_PATTERNS: FunPattern[] = [
  { includes: ["harvard"], excludes: [], selective: true },
  { includes: ["stanford"], excludes: [], selective: true },
  { includes: ["yale"], excludes: [], selective: true },
  { includes: ["princeton"], excludes: [], selective: true },
  { includes: ["columbia university"], excludes: ["british", "district", "chicago"], selective: true },
  { includes: ["university of pennsylvania"], excludes: ["state"], selective: true },
  { includes: ["brown university"], excludes: [], selective: true },
  { includes: ["dartmouth"], excludes: [], selective: true },
  { includes: ["cornell university"], excludes: ["college"], selective: true },
  { includes: ["massachusetts institute of technology"], excludes: [], selective: true },
  { includes: ["california institute of technology"], excludes: [], selective: true },
  { includes: ["university of chicago"], excludes: ["loyola", "state"], selective: true },
  { includes: ["penn state"], excludes: [], selective: false },
  { includes: ["pennsylvania state university"], excludes: [], selective: false },
  { includes: ["arizona state"], excludes: [], selective: false },
  { includes: ["florida state"], excludes: [], selective: false },
  { includes: ["university of alabama"], excludes: ["birmingham", "huntsville", "a&m"], selective: false },
  { includes: ["university of wisconsin-madison"], excludes: [], selective: false },
  { includes: ["university of mississippi"], excludes: ["state", "medical"], selective: false },
  { includes: ["university of arizona"], excludes: ["state"], selective: false },
  { includes: ["syracuse university"], excludes: [], selective: false },
  { includes: ["west virginia university"], excludes: ["state", "at parkersburg"], selective: false },
  { includes: ["university of colorado boulder"], excludes: [], selective: false },
  { includes: ["michigan state"], excludes: [], selective: false },
  { includes: ["university of georgia"], excludes: ["state", "southern", "college"], selective: false },
  { includes: ["university of florida"], excludes: ["state", "international", "gulf"], selective: false },
  { includes: ["university of texas at austin"], excludes: [], selective: false },
  { includes: ["new york university"], excludes: [], selective: false },
  { includes: ["university of california-los angeles"], excludes: [], selective: false },
  { includes: ["university of miami"], excludes: ["ohio", "florida international"], selective: false },
  { includes: ["university of southern california"], excludes: [], selective: false },
  { includes: ["university of california-berkeley"], excludes: [], selective: false },
  { includes: ["georgetown university"], excludes: ["college"], selective: false },
  { includes: ["boston university"], excludes: ["college"], selective: false },
  { includes: ["tulane"], excludes: [], selective: false },
];

type Contribution = { name: string; weight: number; match: number | null };

export type CollegeScore = {
  overall: number;
  fit: number;
  chance: number;
  matched: string[];
  unmatched: string[];
  waiting: string[];
  lines: string[];
};

export type SearchHit = { college: CatalogCollege; percent: number | null };

export function blankFilters(): DiscoverFilters {
  return {
    campusFormat: "any",
    religiousAffiliation: "",
    studentBody: "any",
    location: "any",
    region: "any",
    major: "",
    specificPlace: "",
    ownership: "any",
    campus: "any",
    size: "any",
    distance: "any",
    tuitionMax: TUITION_CAP,
    distanceMiles: DISTANCE_ANY,
    campusLife: [],
    netCostOn: false,
    netCostMax: 35_000,
    sports: false,
    research: false,
    clubs: false,
    internships: false,
    careers: false,
    aid: false,
    studyAbroad: false,
    campusSafety: false,
    weather: false,
    graduation: false,
    salary: false,
    merit: false,
    need: false,
    highAid: false,
    acceptance: "any",
  };
}

function choice<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function normalizeFilters(raw: unknown): DiscoverFilters {
  const blank = blankFilters();
  if (!raw || typeof raw !== "object") return blank;
  const row = raw as Record<string, unknown>;
  const tuition = typeof row.tuitionMax === "number" && Number.isFinite(row.tuitionMax) ? row.tuitionMax : blank.tuitionMax;
  const miles = typeof row.distanceMiles === "number" && Number.isFinite(row.distanceMiles) ? row.distanceMiles : blank.distanceMiles;
  return {
    ...blank,
    homeCoordinates: readCoordinates(row.homeCoordinates),
    campusFormat: choice(row.campusFormat, ["any", "online", "in-person"] as const, "any"),
    religiousAffiliation: typeof row.religiousAffiliation === "string" ? row.religiousAffiliation.trim() : "",
    studentBody: choice(row.studentBody, ["any", "women", "men", "coed"] as const, "any"),
    nearbyPlaces: typeof row.nearbyPlaces === "number" && Number.isFinite(row.nearbyPlaces) ? Math.max(0, Math.min(10, row.nearbyPlaces)) : undefined,
    location: choice(row.location, ["in", "out", "any"] as const, blank.location),
    region: choice(row.region, ["any", "Northeast", "Southeast", "Midwest", "Southwest", "West Coast", "International"] as const, blank.region),
    major: typeof row.major === "string" ? row.major : "",
    specificPlace: typeof row.specificPlace === "string" ? row.specificPlace : "",
    ownership: choice(row.ownership, ["any", "public", "private"] as const, blank.ownership),
    campus: choice(row.campus, ["any", "urban", "suburban", "rural"] as const, blank.campus),
    size: choice(row.size, ["any", "small", "medium", "large"] as const, blank.size),
    distance: choice(row.distance, ["any", "local", "near", "medium", "far", "flight"] as const, blank.distance),
    tuitionMax: Math.min(TUITION_CAP, Math.max(0, tuition)),
    distanceMiles: Math.min(DISTANCE_ANY, Math.max(0, miles)),
    campusLife: Array.isArray(row.campusLife) ? row.campusLife.filter((item): item is string => typeof item === "string" && (CAMPUS_LIFE as readonly string[]).includes(item)) : [],
    netCostOn: row.netCostOn === true,
    netCostMax: typeof row.netCostMax === "number" && Number.isFinite(row.netCostMax) ? Math.min(TUITION_CAP, Math.max(5_000, row.netCostMax)) : blank.netCostMax,
    sports: row.sports === true,
    research: row.research === true,
    clubs: row.clubs === true,
    internships: row.internships === true,
    careers: row.careers === true,
    aid: row.aid === true,
    studyAbroad: row.studyAbroad === true,
    campusSafety: row.campusSafety === true,
    weather: row.weather === true,
    graduation: row.graduation === true,
    salary: row.salary === true,
    merit: row.merit === true,
    need: row.need === true,
    highAid: row.highAid === true,
    acceptance: choice(row.acceptance, ["any", "under20", "20to50", "50to80", "over80"] as const, blank.acceptance),
  };
}

export function activeFilterCount(filters: DiscoverFilters): number {
  let count = 0;
  if (filters.location !== "any") count += 1;
  if (filters.region !== "any") count += 1;
  if (filters.major.trim()) count += 1;
  if (filters.specificPlace.trim()) count += 1;
  if (filters.tuitionMax < TUITION_CAP) count += 1;
  if (filters.size !== "any") count += 1;
  if (filters.campus !== "any") count += 1;
  if (filters.distance !== "any" || filters.distanceMiles < DISTANCE_ANY) count += 1;
  count += filters.campusLife.length;
  if (filters.ownership !== "any") count += 1;
  if (filters.netCostOn) count += 1;
  if (filters.sports) count += 1;
  if (filters.clubs) count += 1;
  if (filters.research) count += 1;
  if (filters.internships) count += 1;
  if (filters.studyAbroad) count += 1;
  if (filters.campusSafety) count += 1;
  if (filters.weather) count += 1;
  if (filters.graduation) count += 1;
  if (filters.careers) count += 1;
  if (filters.salary) count += 1;
  if (filters.aid) count += 1;
  if (filters.merit) count += 1;
  if (filters.need) count += 1;
  if (filters.highAid) count += 1;
  if (filters.acceptance !== "any") count += 1;
  return count;
}

export function badgeText(count: number): string {
  return count > 9 ? "9+" : String(count);
}

export function searchMajors(query: string): string[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return COMMON_MAJORS;
  return MAJOR_CATALOG.filter((major) => major.toLowerCase().includes(needle));
}

export function stateAbbrev(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  if (trimmed.length === 2) return trimmed.toUpperCase();
  return NAME_TO_ABBREV[trimmed.toLowerCase()] ?? "";
}

export function homeStateLabel(value: string | null | undefined): string {
  const abbrev = stateAbbrev(value);
  if (!abbrev) return "your state";
  return STATE_NAMES[abbrev] ?? value?.trim() ?? "your state";
}

export function bandForMiles(miles: number): DiscoverFilters["distance"] {
  if (miles >= DISTANCE_ANY) return "any";
  if (miles < 50) return "local";
  if (miles < 250) return "near";
  if (miles <= 750) return "medium";
  if (miles <= 1_500) return "far";
  return "flight";
}

export function distanceBandLabel(miles: number): string {
  const band = bandForMiles(miles);
  if (band === "local") return "Local · < 50 mi";
  if (band === "near") return "Near · < 250 mi";
  if (band === "medium") return "Medium · 250–750";
  if (band === "far") return "Far · 750–1,500";
  if (band === "flight") return "Flight · 1,500+";
  return "Any distance";
}

export function milesForBand(band: DiscoverFilters["distance"]): number {
  if (band === "local") return 25;
  if (band === "near") return 120;
  if (band === "medium") return 500;
  if (band === "far") return 1_000;
  if (band === "flight") return 1_800;
  return DISTANCE_ANY;
}

export function money(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function chanceBand(chance: number | null): ChanceBand {
  if (chance != null && chance >= 80) return "Safety";
  if (chance != null && chance >= 50) return "Target";
  return "Reach";
}

export function chancePaint(chance: number | null): string {
  if (chance != null && chance >= 80) return "#22c55e";
  if (chance != null && chance >= 50) return "#facc15";
  return "#ef4444";
}

export function todayStamp(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function seenToday(profile: Profile, now = new Date()): string[] {
  if (profile.discoverDay !== todayStamp(now)) return [];
  return Array.isArray(profile.discoverSeen) ? profile.discoverSeen : [];
}

export function canLookAt(_profile: Profile, _name: string, _pro: boolean, _now = new Date()): boolean {
  return true;
}

export function funDeck(catalog: CatalogCollege[]): CatalogCollege[] {
  const used = new Set<string>();
  const ordered: CatalogCollege[] = [];
  for (const pattern of FUN_PATTERNS) {
    const match = catalog.find((college) => {
      const key = college.name.toLowerCase();
      if (used.has(key)) return false;
      return patternMatches(college, pattern);
    });
    if (!match) continue;
    used.add(match.name.toLowerCase());
    ordered.push(match);
  }
  return ordered;
}

function patternMatches(college: CatalogCollege, pattern: FunPattern): boolean {
  const name = college.name.toLowerCase();
  if (!pattern.includes.some((part) => name.includes(part))) return false;
  if (pattern.excludes.some((part) => name.includes(part))) return false;
  if (pattern.selective) {
    const rate = college.acceptancePercent;
    if (rate != null && rate > 0 && rate >= 10) return false;
  }
  return true;
}

export function admissionChanceTone(chance: number | null): "low" | "mid" | "high" | "unavailable" {
  if (chance == null) return "unavailable";
  if (chance < 20) return "low";
  if (chance < 80) return "mid";
  return "high";
}

export function rankedDecks(
  catalog: CatalogCollege[],
  filters: DiscoverFilters,
  userScore: number,
  home: string,
): Record<RankedList, CatalogCollege[]> {
  const rows = catalog.flatMap((college) => {
    if (!passesHard(college, filters, home)) return [];
    if (college.degreeLevel != null && college.degreeLevel !== 3) return [];
    const chance = admissionChance(college.acceptancePercent, userScore);
    const fit = fitFrom(contributions(college, filters, home), true).score;
    return [{ college, chance, fit, tuition: college.tuition }];
  });
  const lists: RankedList[] = ["forYou", "safety", "target", "reach"];
  const decks = { forYou: [], safety: [], target: [], reach: [] } as Record<RankedList, CatalogCollege[]>;
  for (const list of lists) {
    const share = SHARES[list];
    const ranked = rows
      .filter((row) => list === "forYou" || (row.chance != null && admits(list, row.chance)))
      .map((row) => ({ ...row, final: row.chance == null ? -1 : share.fit * row.fit + share.chance * (row.chance / 100) }))
      .sort(forYouOrder);
    decks[list] = ranked.map((row) => row.college);
  }
  return decks;
}

export function scoreCollege(
  college: CatalogCollege,
  filters: DiscoverFilters,
  list: RankedList,
  userScore: number,
  home: string,
): CollegeScore | null {
  if (!passesHard(college, filters, home)) return null;
  const chance = admissionChance(college.acceptancePercent, userScore);
  if (chance == null) return null;
  const fit = fitFrom(contributions(college, filters, home), true);
  const share = SHARES[list];
  const overall = displayPercent(share.fit * fit.score + share.chance * (chance / 100));
  const fitPercent = displayPercent(fit.score);
  const waiting = [...fit.waiting, ...extraWaiting(filters).filter((name) => !fit.waiting.includes(name))];
  const lines = [
    `${overall}% overall match`,
    `${fitPercent}% preference fit`,
    `${chance}% provisional estimate`,
    ADMISSION_LABEL,
  ];
  if (fit.matched.length) lines.push(`Strong matches: ${fit.matched.join(", ")}`);
  return { overall, fit: fitPercent, chance, matched: fit.matched, unmatched: fit.unmatched, waiting, lines };
}

export function searchColleges(
  catalog: CatalogCollege[],
  query: string,
  filters: DiscoverFilters,
  userScore: number,
  home: string,
): SearchHit[] {
  const needle = (collegeSearchAlias(query) ?? query).trim().toLowerCase();
  if (!needle) return [];
  return catalog
    .filter((college) => passesHard(college, filters, home) && (college.name.toLowerCase().includes(needle) || college.city.toLowerCase().includes(needle)))
    .map((college) => {
      const chance = admissionChance(college.acceptancePercent, userScore);
      if (chance == null || !passesHard(college, filters, home)) return { college, percent: null };
      const fit = fitFrom(contributions(college, filters, home), true).score;
      return { college, percent: displayPercent(0.7 * (chance / 100) + 0.3 * fit) };
    })
    .sort((left, right) => {
      const nameMatch = Number(right.college.name.toLowerCase().includes(needle)) - Number(left.college.name.toLowerCase().includes(needle));
      if (nameMatch) return nameMatch;
      const leftPercent = left.percent ?? -1;
      const rightPercent = right.percent ?? -1;
      if (leftPercent !== rightPercent) return rightPercent - leftPercent;
      return left.college.name.localeCompare(right.college.name, undefined, { sensitivity: "base" });
    });
}

export function whyLine(band: ChanceBand, name: string): string {
  if (band === "Reach") return `${name} is highly selective. Your academics are strong, but a few areas need improvement to be competitive.`;
  if (band === "Target") return `${name} lines up well with your profile. Keep sharpening a few edges and this stays a realistic, strong option.`;
  return `${name} looks reachable relative to your metrics. Treat it seriously and it can stay a confident anchor on your list.`;
}

export function keyInsights(band: ChanceBand, college: CatalogCollege): { title: string; subtitle: string }[] {
  const sat = Math.max((college.averageSat ?? 0) - 20, 1400);
  const rate = college.acceptancePercent == null ? null : Math.round(college.acceptancePercent);
  if (band === "Reach") {
    return [
      { title: "Your GPA is competitive", subtitle: "You’re within the middle 50% of admitted students." },
      { title: "SAT score is below average", subtitle: `Most admitted students score ~${sat}+` },
      { title: "Strong fit for Business & Leadership", subtitle: `Your interests align well with ${college.name}’s strengths.` },
    ];
  }
  if (band === "Target") {
    return [
      { title: "Academics sit near the school average", subtitle: "Your GPA and rigor track with typical admits." },
      { title: "Clear program and campus fit", subtitle: `Your interests map cleanly onto ${college.name}’s strengths.` },
      { title: "A sharper spike would help", subtitle: "One standout EC or testing bump would lock this in." },
    ];
  }
  return [
    { title: "Your metrics look competitive", subtitle: "You’re ahead of the typical admitted mid-range." },
    {
      title: "Acceptance odds support confidence",
      subtitle: rate == null ? "A profile that fits this school's published range." : `~${rate}% acceptance with a profile that fits.`,
    },
    { title: "Still craft a thoughtful application", subtitle: "Safeties matter—keep essays and interest authentic." },
  ];
}

export function oddsBoosts(band: ChanceBand, name: string): { percent: number; detail: string }[] {
  if (band === "Reach") {
    return [
      { percent: 12, detail: "Raise SAT by 120+ points" },
      { percent: 8, detail: "Add a leadership role with impact" },
      { percent: 6, detail: "Strengthen and polish your essays" },
    ];
  }
  if (band === "Target") {
    return [
      { percent: 8, detail: "Keep senior-year rigor strong" },
      { percent: 6, detail: "Deepen one leadership story" },
      { percent: 5, detail: `Write a specific why-${name} essay` },
    ];
  }
  return [
    { percent: 5, detail: "Submit early with polished materials" },
    { percent: 4, detail: "Confirm net cost and aid packaging" },
    { percent: 3, detail: "Keep this school as a confidence anchor" },
  ];
}

export async function saveDiscover(profile: Profile): Promise<void> {
  try {
    if (!profile.signedIn) return;
    const { data } = await getSupabase().auth.getUser();
    const userId = data.user?.id;
    if (!userId) return;
    await getSupabase().from("studentquest_tab_snapshots").upsert(
      {
        user_id: userId,
        snapshot_key: "discover",
        payload: {
          user_id: userId,
          filters_saved: profile.filtersSaved,
          filters: profile.discoverFilters,
          favorites: profile.favorites,
          passes: profile.discoverPasses,
          discover_day: profile.discoverDay,
          discover_seen: profile.discoverSeen,
        },
      },
      { onConflict: "user_id,snapshot_key" },
    );
  } catch {
    return;
  }
}

function admits(list: RankedList, chance: number): boolean {
  if (list === "forYou") return chance >= 0;
  if (list === "safety") return chance >= 80;
  if (list === "target") return chance >= 50 && chance < 80;
  return chance < 50;
}

function collegeId(college: CatalogCollege): string {
  return `${college.name}|${college.city}|${college.state}`.toLowerCase();
}

function forYouOrder(
  left: { final: number; fit: number; chance: number | null; tuition: number | null; college: CatalogCollege },
  right: { final: number; fit: number; chance: number | null; tuition: number | null; college: CatalogCollege },
): number {
  if (left.final !== right.final) return right.final - left.final;
  if (left.fit !== right.fit) return right.fit - left.fit;
  if (left.chance !== right.chance) return (right.chance ?? -1) - (left.chance ?? -1);
  const leftCost = left.tuition ?? Number.POSITIVE_INFINITY;
  const rightCost = right.tuition ?? Number.POSITIVE_INFINITY;
  if (leftCost !== rightCost) return leftCost - rightCost;
  const name = left.college.name.localeCompare(right.college.name, undefined, { sensitivity: "base" });
  if (name !== 0) return name;
  return collegeId(left.college).localeCompare(collegeId(right.college));
}

function selectivityOrder(
  left: { final: number; fit: number; chance: number | null; tuition: number | null; college: CatalogCollege },
  right: { final: number; fit: number; chance: number | null; tuition: number | null; college: CatalogCollege },
): number {
  const leftRate = left.college.acceptancePercent;
  const rightRate = right.college.acceptancePercent;
  if (leftRate == null && rightRate == null) return forYouOrder(left, right);
  if (leftRate == null) return 1;
  if (rightRate == null) return -1;
  if (leftRate !== rightRate) return leftRate - rightRate;
  return forYouOrder(left, right);
}

function displayPercent(unit: number): number {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(unit) ? unit : 0));
  return Math.round(clamped * 100);
}

/** Unknown data cannot satisfy a MUST. Soft preferences never remove a school. */
export function passesHard(college: CatalogCollege, filters: DiscoverFilters, home: string): boolean {
  const school = stateAbbrev(college.state);
  const homeState = stateAbbrev(home);
  if (filters.location !== "any" && (!school || !homeState)) return false;
  if (filters.location === "in" && school !== homeState) return false;
  if (filters.location === "out" && school === homeState) return false;
  if (filters.region !== "any" && regionOf(school) !== filters.region) return false;
  if (!placeMatches(`${college.city}, ${college.state}`, filters.specificPlace)) return false;
  if (filters.major.trim() && filters.major !== "Undecided" && (!college.programs?.length || !programMatches(filters.major, college.programs))) return false;
  const cost = school === homeState ? college.totalCostInState : college.totalCostOutOfState;
  if (filters.tuitionMax < TUITION_CAP && (cost == null || !Number.isFinite(cost) || cost > filters.tuitionMax)) return false;
  if (filters.netCostOn && (college.netCost == null || !Number.isFinite(college.netCost) || college.netCost > filters.netCostMax)) return false;
  if (filters.aid && college.financialAid !== true) return false;
  if (filters.merit && college.meritAid !== true) return false;
  if (filters.need && college.needAid !== true) return false;
  if (filters.highAid && college.highAid !== true) return false;
  if (filters.campusFormat && filters.campusFormat !== "any" && !college.campusFormats?.includes(filters.campusFormat)) return false;
  if (filters.religiousAffiliation?.trim() && college.religiousAffiliation?.toLowerCase() !== filters.religiousAffiliation.trim().toLowerCase()) return false;
  if (filters.studentBody && filters.studentBody !== "any" && college.studentBody !== filters.studentBody) return false;
  if (filters.distance !== "any" || filters.distanceMiles < DISTANCE_ANY) {
    const origin = filters.homeCoordinates;
    const miles = origin ? coordinateDistance(origin.latitude, origin.longitude, college.latitude, college.longitude) : null;
    if (miles == null || !distanceFits(miles, filters)) return false;
  }
  return acceptanceFits(college.acceptancePercent, filters.acceptance);
}

function acceptanceFits(rate: number | null, band: DiscoverFilters["acceptance"]): boolean {
  if (band === "any") return true;
  if (rate == null) return false;
  if (band === "under20") return rate < 20;
  if (band === "20to50") return rate >= 20 && rate < 50;
  if (band === "50to80") return rate >= 50 && rate < 80;
  return rate >= 80;
}

export function placeMatches(location: string, place: string): boolean {
  const needle = place.trim().toLowerCase();
  if (!needle) return true;
  return location.trim().toLowerCase().includes(needle);
}

function programMatches(major: string, programs: string[]): boolean {
  const needle = major.trim().toLowerCase();
  if (!needle) return true;
  return programs.some((title) => title.toLowerCase().includes(needle));
}

function mileBand(miles: number): DiscoverFilters["distance"] {
  if (miles < 50) return "local";
  if (miles < 250) return "near";
  if (miles <= 750) return "medium";
  if (miles <= 1_500) return "far";
  return "flight";
}

function distanceFits(miles: number, filters: DiscoverFilters): boolean {
  if (filters.distance !== "any" && mileBand(miles) !== filters.distance) return false;
  if (filters.distanceMiles < DISTANCE_ANY && miles > filters.distanceMiles) return false;
  return true;
}

function contributions(college: CatalogCollege, filters: DiscoverFilters, _home: string): Contribution[] {
  const items: Contribution[] = [];
  if (filters.ownership !== "any") items.push({ name: "public or private", weight: 10, match: ownershipMatch(college, filters.ownership) });
  const wantedLife = [...new Set([...filters.campusLife,
    ...(filters.sports ? ["Big Sports School"] : []), ...(filters.research ? ["Research Focused"] : []), ...(filters.clubs ? ["Clubs"] : [])])];
  if (wantedLife.length) items.push({ name: "campus life", weight: 30, match: college.campusLife == null ? null : wantedLife.filter((item) => college.campusLife!.includes(item)).length / wantedLife.length });
  if (filters.campus !== "any") items.push({ name: "campus", weight: 30, match: campusMatch(college, filters.campus) });
  if (filters.size !== "any") items.push({ name: "size", weight: 20, match: sizeMatch(college, filters.size) });
  if (filters.nearbyPlaces != null) items.push({ name: "nearby places", weight: 10, match: college.nearbyPlacesScore == null ? null : Math.max(0, 1 - Math.abs(college.nearbyPlacesScore - filters.nearbyPlaces) / 10) });
  return items;
}

function extraWaiting(filters: DiscoverFilters): string[] {
  const labels: string[] = [];
  if (filters.campusLife.includes("Greek Life")) labels.push("greek life");
  if (filters.campusLife.includes("Entrepreneurship")) labels.push("entrepreneurship");
  if (filters.campusLife.includes("Party Scene")) labels.push("party scene");
  if (filters.campusLife.includes("Religious Campus")) labels.push("religious campus");
  if (filters.campusLife.includes("Diverse Campus")) labels.push("diverse campus");
  if (filters.campusLife.includes("Quiet Campus")) labels.push("quiet campus");
  if (filters.studyAbroad) labels.push("study-abroad programs");
  if (filters.campusSafety) labels.push("campus safety");
  if (filters.weather) labels.push("weather fit");
  if (filters.graduation) labels.push("graduation rate");
  return labels;
}

function fitFrom(items: Contribution[], neutral: boolean): { score: number; matched: string[]; unmatched: string[]; waiting: string[] } {
  let earned = 0;
  let possible = 0;
  let measurable = false;
  const matched: Contribution[] = [];
  const unmatched: Contribution[] = [];
  const waiting: Contribution[] = [];
  for (const item of items) {
    possible += item.weight;
    if (item.match == null || !Number.isFinite(item.match)) {
      waiting.push(item);
      continue;
    }
    measurable = true;
    const match = Math.min(1, Math.max(0, item.match));
    earned += item.weight * match;
    if (match >= 0.5) matched.push(item);
    else unmatched.push(item);
  }
  const score = !measurable ? (items.length === 0 && neutral ? 0.5 : 0) : Math.min(1, Math.max(0, possible > 0 ? earned / possible : 0));
  const order = (left: Contribution, right: Contribution) => right.weight - left.weight || left.name.localeCompare(right.name);
  return {
    score,
    matched: matched.sort(order).map((item) => item.name),
    unmatched: unmatched.sort(order).map((item) => item.name),
    waiting: waiting.sort(order).map((item) => item.name),
  };
}

function majorMatch(college: CatalogCollege, major: string): number | null {
  const programs = college.programs ?? [];
  if (!programs.length) return null;
  return programMatches(major, programs) ? 1 : 0;
}

function distanceMatch(college: CatalogCollege, filters: DiscoverFilters, home: string): number | null {
  const miles = milesBetweenStates(home, college.state);
  if (miles == null) return 0.5;
  return distanceFits(miles, filters) ? 1 : 0;
}

function locationMatch(college: CatalogCollege, filters: DiscoverFilters, home: string): number | null {
  const school = stateAbbrev(college.state);
  if (!school) return null;
  if (filters.location === "in" && (!home || school !== home)) return 0;
  if (filters.location === "out" && home && school === home) return 0;
  if (filters.region !== "any") {
    const region = regionOf(school);
    if (!region || region !== filters.region) return 0;
  }
  return 1;
}

function ownershipMatch(college: CatalogCollege, wanted: DiscoverFilters["ownership"]): number | null {
  const ownership = ownershipOf(college.schoolType);
  if (!ownership) return null;
  return ownership === wanted ? 1 : 0;
}

function sizeMatch(college: CatalogCollege, wanted: DiscoverFilters["size"]): number | null {
  const size = sizeTier(college.enrollment);
  if (!size) return null;
  return size === wanted ? 1 : 0;
}

function campusMatch(college: CatalogCollege, wanted: DiscoverFilters["campus"]): number | null {
  const campus = campusTier(college.setting);
  if (!campus) return null;
  return campus === wanted ? 1 : 0;
}

function costMatch(college: CatalogCollege, max: number): number | null {
  if (college.tuition == null) return null;
  return college.tuition <= max ? 1 : 0;
}

function sizeTier(enrollment: number | null): DiscoverFilters["size"] | null {
  if (enrollment == null || enrollment <= 0) return null;
  if (enrollment < 5_000) return "small";
  if (enrollment <= 15_000) return "medium";
  return "large";
}

function campusTier(setting: string | null): DiscoverFilters["campus"] | null {
  const value = setting?.toLowerCase() ?? "";
  if (!value) return null;
  if (value.includes("city") || value.includes("urban")) return "urban";
  if (value.includes("suburb") || value.includes("town")) return "suburban";
  if (value.includes("rural")) return "rural";
  return null;
}

function ownershipOf(schoolType: string | null): "public" | "private" | null {
  const value = schoolType?.toLowerCase() ?? "";
  if (!value) return null;
  if (value.includes("public")) return "public";
  if (value.includes("private")) return "private";
  return null;
}

const STATE_CENTROIDS: Record<string, [number, number]> = {
  AL: [32.806671, -86.79113], AK: [61.370716, -152.404419], AZ: [33.729759, -111.431221], AR: [34.969704, -92.373123],
  CA: [36.116203, -119.681564], CO: [39.059811, -105.311104], CT: [41.597782, -72.755371], DE: [39.318523, -75.507141],
  DC: [38.897438, -77.026817], FL: [27.766279, -81.686783], GA: [33.040619, -83.643074], HI: [21.094318, -157.498337],
  ID: [44.240459, -114.478828], IL: [40.349457, -88.986137], IN: [39.849426, -86.258278], IA: [42.011539, -93.210526],
  KS: [38.5266, -96.726486], KY: [37.66814, -84.670067], LA: [31.169546, -91.867805], ME: [44.693947, -69.381927],
  MD: [39.063946, -76.802101], MA: [42.230171, -71.530106], MI: [43.326618, -84.536095], MN: [45.694454, -93.900192],
  MS: [32.741646, -89.678696], MO: [38.456085, -92.288368], MT: [46.921925, -110.454353], NE: [41.12537, -98.268082],
  NV: [38.313515, -117.055374], NH: [43.452492, -71.563896], NJ: [40.298904, -74.521011], NM: [34.840515, -106.248482],
  NY: [42.165726, -74.948051], NC: [35.630066, -79.806419], ND: [47.528912, -99.784012], OH: [40.388783, -82.764915],
  OK: [35.565342, -96.928917], OR: [44.572021, -122.070938], PA: [40.590752, -77.209755], RI: [41.680893, -71.51178],
  SC: [33.856892, -80.945007], SD: [44.299782, -99.438828], TN: [35.747845, -86.692345], TX: [31.054487, -97.563461],
  UT: [40.150032, -111.862434], VT: [44.045876, -72.710686], VA: [37.769337, -78.169968], WA: [47.400902, -121.490494],
  WV: [38.491226, -80.954453], WI: [44.268543, -89.616508], WY: [42.755966, -107.30249],
};

export function milesBetweenStates(home: string, school: string): number | null {
  const from = STATE_CENTROIDS[stateAbbrev(home)];
  const to = STATE_CENTROIDS[stateAbbrev(school)];
  if (!from || !to) return null;
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(to[0] - from[0]);
  const dLon = toRad(to[1] - from[1]);
  const lat1 = toRad(from[0]);
  const lat2 = toRad(to[0]);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function regionOf(abbrev: string): string | null {
  if (!abbrev) return null;
  for (const [region, states] of Object.entries(REGION_STATES)) {
    if (states.includes(abbrev)) return region;
  }
  if (OTHER_STATES.includes(abbrev)) return "Other";
  return "International";
}

export function coordinateDistance(lat1: number, lon1: number, lat2?: number | null, lon2?: number | null): number | null {
  if (lat2 == null || lon2 == null || ![lat1,lon1,lat2,lon2].every(Number.isFinite) || Math.abs(lat1)>90 || Math.abs(lat2)>90 || Math.abs(lon1)>180 || Math.abs(lon2)>180) return null;
  const rad = (v: number) => v * Math.PI / 180;
  const a = Math.sin(rad(lat2-lat1)/2)**2 + Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(rad(lon2-lon1)/2)**2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(Math.min(1,a)));
}

function readCoordinates(value: unknown): DiscoverFilters["homeCoordinates"] {
  if (!value || typeof value !== "object") return undefined;
  const point = value as { latitude?: number; longitude?: number };
  if (typeof point.latitude !== "number" || typeof point.longitude !== "number" || coordinateDistance(point.latitude, point.longitude, point.latitude, point.longitude) == null) return undefined;
  return { latitude: point.latitude, longitude: point.longitude };
}
