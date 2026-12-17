export const LANGUAGE_CODES = ["en", "he", "zh", "hi", "es", "fr", "de", "ru", "pt", "it", "ro", "az", "nl"] as const;

export type Locale = (typeof LANGUAGE_CODES)[number];

export type BillingCycle = "daily" | "monthly" | "yearly";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LANGUAGE_CODES as readonly string[]).includes(value);
}

export type Provider = "google" | "apple" | null;

export type Gender = "male" | "female";

export type DurationUnit = "months" | "years";

export type TestChoice = "SAT" | "ACT" | "Both";

export type ClassSlot = {
  name: string;
  grade: string;
  standing: string;
  rigorRating?: number; // Reviewed score, 0–10.
};

export type GradeEntry = { title: string; score: string; at: string };

export type MetricClass = {
  schoolYear?: string;
  id: string;
  name: string;
  kind: "Core" | "Elective";
  icon: string;
  grade: string;
  teacher: string;
  rigor: "Regular" | "Honors" | "AP";
  notes: string;
  complete: boolean;
  entries: GradeEntry[];
};

export type MetricTest = { practice?: boolean; id: string; test: "SAT" | "ACT"; score: number };

export type MetricActivity = {
  id: string;
  title: string;
  role: string;
  category: string;
  hours: string;
  year: string;
  what: string;
  impact: string;
  duration: string;
  photo: boolean;
};

export type MetricEssay = { id: string; title: string; body: string; ratings: number[] };

export type MetricRecommender = { id: string; name: string; did: string; relationship: string; status: string };

export type MetricsLog = {
  details?: Record<string, Record<string,string>>;
  classes: MetricClass[];
  tests: MetricTest[];
  activities: MetricActivity[];
  essays: MetricEssay[];
  commonApp: string;
  essayTopic: string;
  recommenders: MetricRecommender[];
};

export function emptyMetrics(): MetricsLog {
  return { classes: [], tests: [], activities: [], essays: [], commonApp: "", essayTopic: "", recommenders: [] };
}

export type ActivityCard = {
  name: string;
  role: string;
  impact: string;
  duration: string;
  unit: DurationUnit;
};

export type Letter = {
  name: string;
  how: string;
  impact: string;
  score: number;
  sourceScore?: number; // Reviewed recommender source score, 0–100.
};

export type DiscoverFilters = {
  campusFormat?: "any" | "online" | "in-person";
  religiousAffiliation?: string;
  studentBody?: "any" | "women" | "men" | "coed";
  homeCoordinates?: { latitude: number; longitude: number };
  nearbyPlaces?: number; // Desired score, 0–10.
  location: "in" | "out" | "any";
  region: "any" | "Northeast" | "Southeast" | "Midwest" | "Southwest" | "West Coast" | "International";
  major: string;
  specificPlace: string;
  ownership: "any" | "public" | "private";
  campus: "any" | "urban" | "suburban" | "rural";
  size: "any" | "small" | "medium" | "large";
  distance: "any" | "local" | "near" | "medium" | "far" | "flight";
  tuitionMax: number;
  distanceMiles: number;
  campusLife: string[];
  netCostOn: boolean;
  netCostMax: number;
  sports: boolean;
  research: boolean;
  clubs: boolean;
  internships: boolean;
  careers: boolean;
  aid: boolean;
  studyAbroad: boolean;
  campusSafety: boolean;
  weather: boolean;
  graduation: boolean;
  salary: boolean;
  merit: boolean;
  need: boolean;
  highAid: boolean;
  acceptance: "any" | "under20" | "20to50" | "50to80" | "over80";
};

export type ActivityDetail = {
  role: string | null;
  unit: DurationUnit;
  duration: number;
  stillInvolved: boolean;
  hours: number;
  impact: string;
  level: string | null;
};

export type SavedScores = {
  overall: number;
  academics: number;
  testing: number;
  activities: number;
  essay: number;
  recommendations: number;
  improvement: number;
};

export type ExamScore = {
  name: string;
  score: string;
  status?: "taking" | "completed" | "pending";
};

export type ImprovementSeries = {
  ovr: number[];
  academics: number[];
  extracurriculars: number[];
  essay: number[];
  testing: number[];
  recommendations: number[];
};

export type DreamSchoolRecord = {
  id: string;
  name: string;
  domain: string | null;
  acceptancePercent: number | null;
  averageSat: number | null;
};

export type PhotoFrame = { x: number; y: number; zoom: number; rotation?: number };

export type Profile = {
  name: string;
  firstName: string;
  lastName: string;
  username: string;
  country: string;
  phone: string;
  password: string;
  provider: Provider;
  discovery: string | null;
  gender: Gender | null;
  grade: string | null;
  dob: string;
  schoolType: string | null;
  state: string | null;
  school: string;
  income: string | null;
  assets: string | null;
  race: string | null;
  firstGen: boolean | null;
  schoolLocation: string;
  testChoice: TestChoice | null;
  letters: Letter[];
  activityCards: ActivityCard[];
  finished: boolean;
  pro: boolean;
  promoWolves: boolean;
  downgradeAt: string | null;
  renewalCancelled: boolean;
  billingCycle: BillingCycle | null;
  memberSince: string | null;
  languageCode: Locale;
  photo: string;
  photoFrame: PhotoFrame;
  dreamSchools: string[];
  dreamSchoolRecords: DreamSchoolRecord[];
  selectedDreamSchoolId: string | null;
  applyingEarlyDecision: boolean;
  earlyDecisionSchoolId: string;
  favorites: string[];
  filtersSaved: boolean;
  discoverFilters: DiscoverFilters | null;
  questyDay: string;
  questyUsed: number;
  discoverDay: string;
  discoverSeen: string[];
  discoverPasses: string[];
  essayRatings: number[] | null;
  improvementSet: boolean;
  dreamSchool: string | null;
  major: string | null;
  classes: ClassSlot[];
  scheduleName: string | null;
  sat: string;
  act: string;
  testOptional?: boolean;
  gpaUnweightedScale?: number;
  gpaWeightedScale?: number;
  improvementEvidence?: { gpa: number[]; activities: number[]; rigor: number[]; classRank: number[] };
  gpaUnweighted: string;
  gpaWeighted: string;
  gpaPrevious: string;
  classRank: string;
  previousSat: string;
  apCourseCount: number;
  honorsCourseCount: number;
  ibCourseCount: number;
  dualCourseCount: number;
  standardCourseCount: number;
  apTests: ExamScore[];
  ibTests: ExamScore[];
  improvementSeries: ImprovementSeries;
  recCount: number;
  recs: string[];
  categories: string[];
  activities: Record<string, string[]>;
  details: Record<string, ActivityDetail>;
  improvement: {
    english: number;
    math: number;
    science: number;
  };
  signedIn: boolean;
  rankTier: string;
  savedScores: SavedScores | null;
  metrics: MetricsLog;
};

export type Frame =
  | {
      step:
        | "welcome"
        | "signup"
        | "login"
        | "forgot"
        | "discovery"
        | "gender"
        | "grade"
        | "demographics"
        | "dream"
        | "major"
        | "classes"
        | "ap-courses"
  | "scores"
        | "recommendations"
        | "activities"
        | "improvement"
        | "finale"
        | "app";
    }
  | { step: "activity-lines"; category: string }
  | { step: "activity-detail"; category: string; index: number };

export const blankDetail = (): ActivityDetail => ({
  role: null,
  unit: "months",
  duration: 3,
  stillInvolved: true,
  hours: 2,
  impact: "",
  level: null,
});

export function emptyClasses(): ClassSlot[] {
  return Array.from({ length: 3 }, () => ({ name: "", grade: "", standing: "" }));
}

export function emptyActivityCards(): ActivityCard[] {
  return Array.from({ length: 3 }, () => ({ name: "", role: "", impact: "", duration: "", unit: "years" as const }));
}

export function emptyLetters(): Letter[] {
  return [{ name: "", how: "", impact: "", score: 0 }];
}

export const initialProfile: Profile = {
  name: "",
  firstName: "",
  lastName: "",
  username: "",
  country: "US",
  phone: "",
  password: "",
  provider: null,
  discovery: null,
  gender: null,
  grade: null,
  dob: "",
  schoolType: null,
  state: null,
  school: "",
  income: null,
  assets: null,
  race: null,
  firstGen: true,
  schoolLocation: "",
  testChoice: null,
  letters: emptyLetters(),
  activityCards: emptyActivityCards(),
  finished: false,
  pro: false,
  promoWolves: false,
  downgradeAt: null,
  renewalCancelled: false,
  billingCycle: null,
  memberSince: null,
  languageCode: "en",
  photo: "",
  photoFrame: { x: 0, y: 0, zoom: 1 },
  dreamSchools: [],
  dreamSchoolRecords: [],
  selectedDreamSchoolId: null,
  applyingEarlyDecision: false,
  earlyDecisionSchoolId: "",
  favorites: [],
  filtersSaved: false,
  discoverFilters: null,
  questyDay: "",
  questyUsed: 0,
  discoverDay: "",
  discoverSeen: [],
  discoverPasses: [],
  essayRatings: null,
  improvementSet: false,
  dreamSchool: null,
  major: null,
  classes: emptyClasses(),
  scheduleName: null,
  sat: "",
  act: "",
  gpaUnweighted: "",
  gpaWeighted: "",
  gpaPrevious: "",
  classRank: "",
  previousSat: "",
  apCourseCount: 0,
  honorsCourseCount: 0,
  ibCourseCount: 0,
  dualCourseCount: 0,
  standardCourseCount: 0,
  apTests: [],
  ibTests: [],
  improvementSeries: {
    ovr: [],
    academics: [],
    extracurriculars: [],
    essay: [],
    testing: [],
    recommendations: [],
  },
  recCount: 1,
  recs: [""],
  categories: [],
  activities: {},
  details: {},
  improvement: { english: 50, math: 50, science: 50 },
  signedIn: false,
  rankTier: "",
  savedScores: null,
  metrics: emptyMetrics(),
};

export function progressFor(frame: Frame) {
  switch (frame.step) {
    case "signup":
      return 0.18;
    case "discovery":
      return 0.3;
    case "gender":
      return 0.42;
    case "grade":
      return 0.52;
    case "demographics":
      return 0.62;
    case "dream":
      return 0.7;
    case "major":
      return 0.76;
    case "classes":
      return 0.82;
    case "ap-courses":
      return 0.85;
    case "scores":
      return 0.87;
    case "recommendations":
      return 0.9;
    case "activities":
      return 0.93;
    case "activity-lines":
      return 0.95;
    case "activity-detail":
      return 0.98;
    case "improvement":
      return 1;
    default:
      return null;
  }
}

export function frameKey(frame: Frame) {
  if (frame.step === "activity-lines") return `lines-${frame.category}`;
  if (frame.step === "activity-detail") return `detail-${frame.category}-${frame.index}`;
  return frame.step;
}
