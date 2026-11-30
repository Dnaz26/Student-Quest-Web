import type { Profile } from "@/onboarding/types";
import { MAJORS } from "@/onboarding/data";
import { admissionChance } from "./admission";
import type { CatalogCollege } from "./collegeSearch";
import { satActBenchmark } from "./dreamSchools";
import { displayedScores, overallReplacingTesting, testingPercentFor } from "./scoring";
import { getSupabase } from "./supabase";

export const STARTER_PROMPTS = [
  "What extracurriculars matter the most and why",
  "Do the SAT and ACT matter the same",
  "Should I take higher rigor classes and do worse or easier and better",
  "What will increase my chances of getting into my dream school",
  "How many recommendation letters should I ask for",
  "Does my essay topic matter more than my grades",
  "When should I start my college applications",
];

export const TOOLS = [
  { id: "sat", label: "SAT / ACT" },
  { id: "compare", label: "Compare" },
  { id: "aid", label: "Aid" },
  { id: "essays", label: "Essays" },
  { id: "schedule", label: "Schedule" },
  { id: "plan", label: "Plan" },
  { id: "major", label: "Major" },
  { id: "odds", label: "Odds" },
  { id: "foryou", label: "For You" },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

export type ChatQuestion = { question: string; options: string[] };

export type ChatPrompt = { category: string; question: string; options: string[]; questions: ChatQuestion[] };

export type ChatMessage = { id: string; role: "user" | "questy"; text: string; prompt?: ChatPrompt; note?: string };

export type SavedChat = {
  id: string;
  title: string;
  preview: string;
  messages: ChatMessage[];
  updatedAt: string;
};

const CHAT_KEY = "sq-counseling-chats-v1";
const LIMIT_TEXT =
  "Free accounts get 5 Questy replies a day. Premium is still on sale, and it unlocks unlimited Questy, every Discover school, and Update.";

export function starterReply(question: string): string {
  const key = question.toLowerCase();
  if (key.includes("extracurricular")) {
    return "The activities that matter most are the ones you stayed with, led, and can explain. A few deep commitments with real impact beat a long list of clubs you barely joined. Admissions readers look for initiative, time, and a result you can describe.";
  }
  if (key.includes("sat") && key.includes("act")) {
    return "They do not matter the same for every student. Colleges that accept both treat a strong SAT and a strong ACT as equal. Take the one that fits how you work: the SAT rewards careful pacing, and the ACT rewards speed. Your dream school's published range is the score that actually moves your chance.";
  }
  if (key.includes("rigor")) {
    return "Take the hardest classes you can handle while still earning strong grades. A higher-rigor schedule with solid marks beats an easy schedule with perfect marks, and it also beats a too-hard schedule full of low grades. The useful line is the hardest load where you still stay in the A and B range.";
  }
  if (key.includes("increase") || key.includes("dream school")) {
    return "The biggest lifts are the gap between your Student OVR and that school's profile: grades in core classes, the SAT or ACT score they publish, and one or two activities that show leadership. Close the largest gap first. A 100% acceptance school is already a sure chance, and a 0 Student OVR keeps every other chance at 0 until your profile has real scores.";
  }
  if (key.includes("recommendation")) {
    return "Ask teachers who have seen your work over time, usually two academic teachers plus one more if a school allows it. Quality beats quantity. A specific letter from someone who knows your work is stronger than an extra letter from someone who only knows your name.";
  }
  if (key.includes("essay")) {
    return "Grades and testing decide whether you are in range. The essay decides whether you sound like a real person once you are. A clear topic from your own life matters, and it does not replace a weak transcript.";
  }
  return "Start the pieces schools actually read as soon as your junior year grades and a first SAT or ACT score exist. The Common App essay, your activity list, and the teachers you will ask should be underway before senior fall so you are editing, not starting, when deadlines arrive.";
}

export function limitMessage(): string {
  return LIMIT_TEXT;
}

export function canReply(_profile: Profile, _now = new Date()): boolean {
  return true;
}

export function nextReplyCount(profile: Profile, now = new Date()): { questyDay: string; questyUsed: number } {
  const today = now.toISOString().slice(0, 10);
  const used = profile.questyDay === today ? profile.questyUsed : 0;
  return { questyDay: today, questyUsed: used + 1 };
}

export function toolFromText(text: string): ToolId | null {
  const key = text.trim().toLowerCase().replace(/[?.!]+$/g, "");
  return TOOLS.find((tool) => tool.label.toLowerCase() === key)?.id ?? null;
}

export function comparePair(text: string): [string, string] | null {
  const trimmed = text.trim().replace(/[?.!]+$/g, "");
  if (STARTER_PROMPTS.some((prompt) => prompt.toLowerCase() === trimmed.toLowerCase())) return null;
  if (/\b(what|should|do|does|how|when|why|which)\b/i.test(trimmed)) return null;
  const match = trimmed.match(/^(.+?)\s+(?:and|vs\.?|versus)\s+(.+)$/i);
  if (!match) return null;
  const left = match[1].trim();
  const right = match[2].trim();
  if (left.length < 2 || right.length < 2) return null;
  if (left.split(/\s+/).length > 6 || right.split(/\s+/).length > 6) return null;
  if (toolFromText(trimmed) || toolFromText(left) || toolFromText(right)) return null;
  return [left, right];
}

export function mentionQuery(draft: string): string | null {
  const match = draft.match(/(?:^|\s)@([^\s@]*)$/);
  return match ? match[1].toLowerCase() : null;
}

export function insertMention(draft: string, label: string): string {
  return draft.replace(/(?:^|\s)@[^\s@]*$/, (chunk) => (chunk.startsWith(" ") ? ` ${label}` : label));
}

export function loadChats(): { chats: SavedChat[]; activeId: string | null; messages: ChatMessage[] } {
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    if (!raw) return { chats: [], activeId: null, messages: [] };
    const data = JSON.parse(raw) as { chats?: SavedChat[]; activeId?: string | null; messages?: ChatMessage[] };
    return {
      chats: Array.isArray(data.chats) ? data.chats : [],
      activeId: data.activeId ?? null,
      messages: Array.isArray(data.messages) ? data.messages : [],
    };
  } catch {
    return { chats: [], activeId: null, messages: [] };
  }
}

export function saveChats(chats: SavedChat[], activeId: string | null, messages: ChatMessage[]) {
  localStorage.setItem(CHAT_KEY, JSON.stringify({ chats, activeId, messages }));
}

export async function syncChats(profile: Profile, chats: SavedChat[], activeId: string | null, messages: ChatMessage[]) {
  saveChats(chats, activeId, messages);
  if (!profile.signedIn) return;
  const { data } = await getSupabase().auth.getUser();
  const userId = data.user?.id;
  if (!userId) return;
  await getSupabase().from("studentquest_tab_snapshots").upsert(
    {
      user_id: userId,
      snapshot_key: "counseling",
      payload: { chats, active_id: activeId, messages },
    },
    { onConflict: "user_id,snapshot_key" },
  );
}

export async function pullChats(): Promise<{ chats: SavedChat[]; activeId: string | null; messages: ChatMessage[] } | null> {
  const { data: userData } = await getSupabase().auth.getUser();
  if (!userData.user) return null;
  const { data, error } = await getSupabase()
    .from("studentquest_tab_snapshots")
    .select("payload")
    .eq("snapshot_key", "counseling")
    .maybeSingle();
  if (error || !data) return null;
  const payload = data.payload as { chats?: SavedChat[]; active_id?: string | null; messages?: ChatMessage[] };
  if (!payload || !Array.isArray(payload.chats)) return null;
  return {
    chats: payload.chats,
    activeId: payload.active_id ?? null,
    messages: Array.isArray(payload.messages) ? payload.messages : [],
  };
}

export function satResearch(profile: Profile, test: "SAT" | "ACT" | "Both", school: CatalogCollege | null, explored: number) {
  const benchmark = school?.averageSat ? satActBenchmark({
    id: school.name,
    name: school.name,
    domain: school.domain,
    acceptancePercent: school.acceptancePercent,
    averageSat: school.averageSat,
  }) : null;
  const using = test === "ACT" ? "ACT" : "SAT";
  const needed = using === "ACT" ? (benchmark?.act ?? school?.averageAct ?? 33) : (benchmark?.low ?? school?.averageSat ?? 1450);
  const savedRaw = using === "ACT" ? Number(profile.act) : Number(profile.sat);
  const yours = Number.isFinite(savedRaw) && savedRaw > 0 ? Math.round(savedRaw) : null;
  const gap = yours == null ? needed : Math.max(0, needed - yours);
  const cleared = yours != null && yours >= needed;
  const strength = yours != null && needed > 0 ? Math.min(100, Math.round((yours / needed) * 100)) : 0;
  const overall = displayedScores(profile).overall;
  const exploredOverall = overallReplacingTesting(profile, testingPercentFor(using, explored));
  const now = school ? admissionChance(school.acceptancePercent, overall) : null;
  const next = school ? admissionChance(school.acceptancePercent, exploredOverall) : null;
  const average = using === "ACT" ? school?.averageAct ?? null : school?.averageSat ?? null;
  const lift = average && explored > average ? ((explored - average) / average) * 100 : 0;
  return { using, needed, yours, gap, cleared, strength, now, next, average, lift, schoolName: school?.name ?? "your dream school" };
}

export type Award = { id: string; title: string; amount: string; days: number; match: number; pool: string; points: string[] };

const AWARDS: Award[] = [
  { id: "sch_stem", title: "STEM Excellence Award", amount: "$5,000", days: 12, match: 85, pool: "1,248 students", points: ["Exceeds 3.8 GPA requirement with your current 4.0 AP Physics standing.", "Computer Science and Engineering focus matches the STEM mandate.", "Robotics leadership and tech internship demonstrate high innovation potential."] },
  { id: "sch_bio", title: "Bio-Research Grant", amount: "$3,500", days: 9, match: 82, pool: "892 students", points: ["AP Biology and Chemistry track exceeds published science prerequisites.", "Declared interest in biomedical research aligns with grant scope.", "Lab internship hours and science fair placement strengthen the packet."] },
  { id: "sch_global", title: "Global Leaders Grant", amount: "$2,500", days: 5, match: 60, pool: "2,104 students", points: ["Meets cumulative GPA and service-hour thresholds for this cycle.", "International relations coursework supports the leadership narrative.", "Model UN captaincy and bilingual outreach add differentiation."] },
  { id: "sch_lit", title: "Literary Arts Scholarship", amount: "$1,500", days: 15, match: 54, pool: "1,560 students", points: ["Portfolio word count and GPA floor both clear automatic screening.", "Creative writing concentration maps cleanly to arts criteria.", "Published anthology piece and editor role show sustained craft."] },
  { id: "sch_tech", title: "Future Tech Scholarship", amount: "$10,000", days: 20, match: 30, pool: "4,200 students", points: ["GPA sits slightly below the median winner profile but within appeal range.", "CS pathway matches sponsor focus; strengthen systems coursework.", "Add shipped product metrics and mentor letters to move the needle."] },
  { id: "sch_creative", title: "Creative Arts Fellowship", amount: "$1,200", days: 8, match: 25, pool: "3,015 students", points: ["Portfolio meets minimum pieces; jury prefers a tighter thematic arc.", "Visual arts track fits; cross-train with digital media for bonus points.", "Community mural project and gallery show add credibility for round two."] },
  { id: "sch_service", title: "Community Service Award", amount: "$2,500", days: 18, match: 70, pool: "2,140 students", points: ["Service hours and a school activity give this award a real path.", "Open to every major when the service record is specific.", "A short note on who the work helped raises the match."] },
  { id: "sch_firstgen", title: "First-Generation Scholars Grant", amount: "$4,000", days: 24, match: 64, pool: "1,860 students", points: ["Built for students whose parents did not finish a four-year degree.", "Any major qualifies when the application is complete.", "Income band and a counselor note are the main checks."] },
  { id: "sch_lead", title: "Leadership Futures Prize", amount: "$3,000", days: 15, match: 58, pool: "2,640 students", points: ["A club office, team role, or job lead is enough to apply.", "Business, government, and service majors get a small lift.", "Name the people you organized and what changed."] },
  { id: "fa_pell", title: "Federal Pell Grant", amount: "$7,395", days: 12, match: 85, pool: "1,248 students", points: ["Need-based federal grant for students who qualify on the FAFSA.", "Any major qualifies.", "Submit the FAFSA to stay in the pool."] },
  { id: "fa_seog", title: "Federal SEOG Grant", amount: "$4,000", days: 9, match: 82, pool: "892 students", points: ["Campus-based federal grant for students with the most need.", "The college awards it from a limited fund.", "Early FAFSA filing improves the campus ranking."] },
  { id: "fa_state", title: "State Tuition Assistance", amount: "$2,500", days: 5, match: 60, pool: "2,104 students", points: ["Residency and GPA thresholds apply for this award year.", "Public university pathways match the state program.", "Complete the state aid addendum."] },
  { id: "fa_inst", title: "Institutional Merit Grant", amount: "$1,500", days: 15, match: 54, pool: "1,560 students", points: ["Academic index clears the merit floor for automatic consideration.", "The college maps the award to its own funds.", "A leadership note strengthens discretionary review."] },
  { id: "fa_private", title: "Private Loan Bridge", amount: "$10,000", days: 20, match: 30, pool: "4,200 students", points: ["A cosigner profile is needed for a competitive rate.", "This is a loan, so the amount should stay as small as the gap.", "A smaller request improves the match."] },
  { id: "fa_workstudy", title: "Work-Study Reserve", amount: "$1,200", days: 8, match: 25, pool: "3,015 students", points: ["Work-study depends on the FAFSA and the campus job list.", "On-campus jobs are competitive for first-years.", "Accept the award and complete hiring early."] },
];

export function aidAwards(answers: { firstGen: string; service: string; leadership: string }, query: string): Award[] {
  const needle = query.trim().toLowerCase();
  const rows = AWARDS.map((award) => {
    let match = award.match;
    if (answers.firstGen === "Yes" && award.id.startsWith("sch_")) match += 8;
    if (answers.service === "More than 100 hours") match += 10;
    else if (answers.service === "20–100 hours") match += 4;
    if (answers.leadership === "Yes") match += 6;
    return { ...award, match: Math.min(99, Math.max(1, match)) };
  }).sort((left, right) => right.match - left.match);
  if (!needle) return rows;
  return rows.filter((award) => award.title.toLowerCase().includes(needle) || award.amount.toLowerCase().includes(needle));
}

export function essayOutline(hobbies: string, activities: string, family: string, home: string) {
  const blob = `${hobbies} ${activities} ${family} ${home}`.toLowerCase();
  let topic = "The moment I stopped waiting to be ready";
  if (/team|sport|game|coach/.test(blob)) topic = "Pressure, and what the team taught me";
  else if (/mom|dad|family|sister|brother|parent/.test(blob)) topic = "What my family taught me when it counted";
  else if (/fail|lost|reject|mistake/.test(blob)) topic = "The setback that reset my plan";
  else if (/build|code|robot|project/.test(blob)) topic = "The project that made me stay with hard problems";
  else if (/moved|new school|immigra/.test(blob)) topic = "Starting over, and what I kept";
  const opening = hobbies.trim() || activities.trim();
  const people = family.trim() || "the people in that scene";
  const change = home.trim() || "what changed afterward";
  return {
    topic,
    opening,
    people,
    change,
    structure: [
      `Start inside the scene: ${opening}.`,
      `Bring in ${people} with one concrete action.`,
      `Turn the essay on ${change}.`,
      "Close on why that change still guides you now.",
    ],
  };
}

export function essayFeedbackScore(topic: string, opening: string, middle: string, ending: string): { score: number; tighten: string } {
  const moment = opening.trim();
  const people = middle.trim();
  const change = ending.trim();
  const blob = `${topic} ${moment} ${people} ${change}`.toLowerCase();
  let score = 40;
  if (moment.split(/\s+/).filter(Boolean).length >= 6) score += 18;
  if (people.split(/\s+/).filter(Boolean).length >= 3) score += 16;
  if (change.split(/\s+/).filter(Boolean).length >= 4) score += 18;
  if (/[0-9]/.test(blob)) score += 8;
  score = Math.min(100, score);
  const gaps: string[] = [];
  if (moment.split(/\s+/).filter(Boolean).length < 6) gaps.push("the opening needs a scene of at least six words");
  if (people.split(/\s+/).filter(Boolean).length < 3) gaps.push("the middle needs the people in that scene");
  if (change.split(/\s+/).filter(Boolean).length < 4) gaps.push("the ending needs the change");
  const tighten = gaps.length ? `Tighten this: ${gaps.join(", ")}.` : "The paragraphs are specific enough to revise for voice and the last line.";
  return { score, tighten };
}

export function scheduleRows(names: { name: string; kind: string }[], major: string, dream: string) {
  const ideal = idealSchedule(major);
  return names.filter((row) => row.name.trim()).map((row) => {
    const lower = row.name.toLowerCase();
    const matched = [...ideal.classes, ...ideal.activities].some((target) => {
      const needle = target.toLowerCase().replace(/^ap /, "");
      return lower.includes(needle) || needle.includes(lower);
    });
    let value = matched ? 88 : 62;
    if (lower.includes("ap ") || lower.startsWith("ap")) value += 6;
    if (lower.includes("honor")) value += 4;
    value = Math.min(99, value);
    const lift = Math.max(1, Math.floor((value - 55) / 7));
    const school = dream || "your dream school";
    return { ...row, score: value, impact: `+${lift} on the admission chance at ${school}` };
  });
}

function idealSchedule(major: string) {
  const text = major.toLowerCase();
  if (/computer|engineer|data/.test(text)) return { classes: ["AP Computer Science", "AP Calculus", "AP Physics"], activities: ["Robotics Club"] };
  if (/bio|chem|health|nurs/.test(text)) return { classes: ["AP Biology", "AP Chemistry", "AP Calculus"], activities: ["Science Olympiad"] };
  if (/business|econ|finance/.test(text)) return { classes: ["AP Statistics", "AP Macroeconomics", "AP English"], activities: ["DECA"] };
  if (/art|design|film|music/.test(text)) return { classes: ["AP Art", "AP English", "AP History"], activities: ["Art Club"] };
  return { classes: ["AP English", "AP History", "AP Statistics"], activities: ["Model UN"] };
}

export function rankedMajors(answers: Record<string, string>, query: string) {
  const needle = query.trim().toLowerCase();
  const rows = MAJORS.filter((title) => title !== "Undecided").map((title) => ({
    title,
    rank: majorScore(title, answers),
    jobs: majorJobs(title),
  })).sort((left, right) => right.rank - left.rank);
  const list = needle ? rows.filter((row) => row.title.toLowerCase().includes(needle)) : rows.slice(0, 8);
  return list;
}

function majorScore(title: string, answers: Record<string, string>): number {
  const lower = title.toLowerCase();
  const free = (answers.free ?? "").toLowerCase();
  const subject = (answers.subject ?? "").toLowerCase();
  const style = (answers.style ?? "").toLowerCase();
  const goal = (answers.goal ?? "").toLowerCase();
  const math = (answers.math ?? "").toLowerCase();
  let value = 42;
  if (free.includes("build") && /computer|engineer|software/.test(lower)) value += 28;
  if (free.includes("experiment") && /bio|chem|physic|health/.test(lower)) value += 28;
  if (free.includes("people") && /psych|nurs|educat|socio/.test(lower)) value += 28;
  if (free.includes("art") && /art|design|film|music/.test(lower)) value += 28;
  if (free.includes("project") && /business|manage|market/.test(lower)) value += 26;
  if (free.includes("number") && /math|stat|finance|account|data/.test(lower)) value += 28;
  if (subject.includes("math") && /math|stat|engineer|finance/.test(lower)) value += 12;
  if (subject.includes("science") && /bio|chem|physic|health/.test(lower)) value += 12;
  if (subject.includes("english") && /english|journal|writing/.test(lower)) value += 12;
  if (subject.includes("history") && /history|politic|law/.test(lower)) value += 12;
  if (subject.includes("art") && /art|design|film/.test(lower)) value += 12;
  if (subject.includes("business") && /business|market|finance/.test(lower)) value += 12;
  if (style.includes("lead") && /business|manage|politic/.test(lower)) value += 8;
  if (style.includes("team") && /nurs|educat|business/.test(lower)) value += 6;
  if (goal.includes("pay") && /computer|engineer|finance|data/.test(lower)) value += 8;
  if (goal.includes("help") && /nurs|psych|educat|health/.test(lower)) value += 8;
  if (goal.includes("create") && /design|art|film|architect/.test(lower)) value += 8;
  if (goal.includes("discover") && /bio|physic|research|chem/.test(lower)) value += 8;
  if (math === "no" && /math|physic|engineer|stat/.test(lower)) value -= 24;
  if (math === "yes" && /math|data|stat|engineer/.test(lower)) value += 8;
  return Math.min(99, Math.max(8, value));
}

function majorJobs(title: string): string[] {
  const lower = title.toLowerCase();
  if (/computer|software|data|information/.test(lower)) return ["Software developer", "Data analyst", "Product engineer"];
  if (/bio|chem|health|nurs|med/.test(lower)) return ["Research assistant", "Lab scientist", "Clinical specialist"];
  if (/business|market|econ|finance/.test(lower)) return ["Analyst", "Account manager", "Operations lead"];
  if (/art|design|film|music/.test(lower)) return ["Designer", "Studio artist", "Creative producer"];
  if (/psych|educat/.test(lower)) return ["Counselor", "Research coordinator", "Program specialist"];
  if (/politic|international|law/.test(lower)) return ["Policy aide", "Paralegal", "Community organizer"];
  return ["Analyst", "Coordinator", "Specialist"];
}

export function oddsCall(chance: number): string {
  if (chance >= 70) return "Questy's call: apply. This is a likely school.";
  if (chance >= 30) return "Questy's call: apply as a target.";
  return "Questy's call: keep it as a reach.";
}

const WARM = new Set(["FL", "TX", "AZ", "CA", "HI", "GA", "LA", "AL", "SC", "NV", "NM", "Florida", "Texas", "Arizona", "California"]);
const COLD = new Set(["MN", "WI", "MI", "ME", "VT", "NH", "ND", "SD", "MT", "AK", "WY", "Minnesota", "Wisconsin", "Michigan", "Maine"]);

export function forYouSchools(colleges: CatalogCollege[], answers: Record<string, string>, overall: number, homeState: string) {
  const reachable = colleges.flatMap((school) => {
    const chance = admissionChance(school.acceptancePercent, overall);
    if (chance == null || chance < 30) return [];
    return [{ school, chance }];
  });
  const ranked = reachable.filter(({ school }) => {
    const setting = (school.setting ?? "").toLowerCase();
    const campus = (answers.campus ?? "").toLowerCase();
    if (campus.includes("city") && setting && !/city|urban/.test(setting)) return false;
    if (campus.includes("neighborhood") && setting && !/suburb/.test(setting)) return false;
    if (campus.includes("quiet") && setting && !/rural|town/.test(setting)) return false;
    const size = (answers.size ?? "").toLowerCase();
    if (size.includes("large") && school.enrollment && school.enrollment < 15000) return false;
    if (size.includes("small") && school.enrollment && school.enrollment >= 8000) return false;
    const sector = (answers.sector ?? "").toLowerCase();
    const type = (school.schoolType ?? "").toLowerCase();
    if (sector.includes("public") && type.includes("private")) return false;
    if (sector === "private" && type.includes("public")) return false;
    const cost = (answers.cost ?? "").toLowerCase();
    if (cost.includes("afford") && school.tuition && school.tuition > 35000) return false;
    if ((answers.home ?? "") === "Yes" && homeState && school.state && school.state.toLowerCase() !== homeState.toLowerCase()) return false;
    const weather = (answers.weather ?? "").toLowerCase();
    if (weather === "warm" && school.state && !WARM.has(school.state)) return false;
    if (weather === "cold" && school.state && !COLD.has(school.state)) return false;
    return true;
  });
  const pool = ranked.length ? ranked : reachable;
  const priority = (answers.priority ?? "").toLowerCase();
  return pool
    .map((row) => {
      let sort = row.chance;
      if (priority.includes("major")) sort += 10;
      return { ...row, sort };
    })
    .sort((left, right) => right.sort - left.sort)
    .slice(0, 12);
}

export function money(value: number | null): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function locationLine(school: { city?: string; state?: string }): string {
  return [school.city, school.state].filter(Boolean).join(", ") || "—";
}
