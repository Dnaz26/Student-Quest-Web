const NAMES = [
  "Alex Rivers",
  "Jordan Lee",
  "Sam Patel",
  "Morgan Chen",
  "Riley Brooks",
  "Taylor Kim",
  "Casey Nguyen",
  "Jamie Ortiz",
  "Drew Martin",
  "Quinn Adams",
  "Priya Shah",
  "Noah Kim",
  "Elena Ruiz",
  "Chris Park",
  "Sage Moore",
  "Avery Stone",
  "Blake Turner",
  "Harper Lane",
  "Indigo West",
  "Jules Hart",
  "Kai Monroe",
  "Logan Pierce",
  "Marlowe Bell",
  "Nico Vale",
  "Oakley Frost",
  "Parker Reed",
  "Remy Cole",
  "Skyler Nash",
  "Tatum Ross",
  "Wren Lake",
];

const ACTIVITIES = [
  "Science Olympiad captain",
  "Varsity soccer",
  "Robotics club lead programmer",
  "School newspaper editor",
  "Model UN delegate",
  "Hospital volunteer",
  "Debate team",
  "Jazz band first chair",
  "Math tutoring nonprofit",
  "Research intern at local university",
  "Student body treasurer",
  "Coding bootcamp mentor",
];

const AWARDS = [
  "National Merit Semifinalist",
  "Regional science fair winner",
  "AP Scholar with Distinction",
  "All-state musician",
  "President's Volunteer Service Award",
  "Hackathon finalist",
];

const LEADERSHIP = [
  "Founder, community STEM outreach club",
  "Captain, varsity athletics",
  "Lead organizer, school charity drive",
  "Section leader, marching band",
];

const AP_CLASSES = [
  "Calculus BC",
  "Physics C",
  "Statistics",
  "Chemistry",
  "English Lang",
  "US History",
  "Comp Sci A",
  "Macroeconomics",
  "Biology",
  "World History",
  "English Lit",
  "Psychology",
  "Spanish Lang",
  "Art History",
  "Human Geography",
  "Gov & Politics",
];

const MAJORS = ["Computer Science", "Biology", "Business", "Economics", "Engineering", "Psychology"];
const GRADES = ["9th Grade", "10th Grade", "11th Grade", "12th Grade"];

export type Applicant = {
  id: string;
  rank: number;
  name: string;
  matchPercent: number;
  initials: string;
};

export type ApplicantProfile = {
  username: string;
  grade: string;
  gpa: string;
  sat: string;
  classRank: string;
  apClasses: string[];
  metrics: { label: string; score: number }[];
  weightedGpa: string;
  satAct: string;
  apCount: number;
  honors: number;
  clubs: string;
  leadership: number;
  awards: number;
  essay: string;
  letters: string;
  major: string;
  overall: number;
};

function wrap64(value: bigint): bigint {
  const bits = value & ((1n << 64n) - 1n);
  return bits >= 1n << 63n ? bits - (1n << 64n) : bits;
}

function stableHash(value: string): bigint {
  let hash = 2166136261n;
  for (const byte of new TextEncoder().encode(value)) {
    hash = wrap64((hash ^ BigInt(byte)) * 16777619n);
  }
  if (hash === -(1n << 63n)) return 0n;
  return hash < 0n ? -hash : hash;
}

function positiveModulo(value: bigint, divisor: number): number {
  if (divisor <= 0) return 0;
  const width = BigInt(divisor);
  const remainder = value % width;
  const normalized = remainder < 0n ? remainder + width : remainder;
  return Number(normalized);
}

function mul(value: bigint, factor: number): bigint {
  return wrap64(value * BigInt(factor));
}

function add(left: bigint, right: bigint): bigint {
  return wrap64(left + right);
}

function pick(pool: string[], count: number, seed: number): string[] {
  const result: string[] = [];
  const used = new Set<number>();
  let cursor = seed;
  while (result.length < Math.min(count, pool.length)) {
    const index = Math.abs(cursor) % pool.length;
    cursor += 13;
    if (used.has(index)) continue;
    used.add(index);
    result.push(pool[index]);
  }
  return result;
}

export function applicantsFor(collegeId: string): Applicant[] {
  const seed = stableHash(collegeId);
  const count = 3 + positiveModulo(seed, 8);
  const used = new Set<number>();
  return Array.from({ length: count }, (_, offset) => {
    let nameIndex = positiveModulo(add(mul(seed, 17), mul(BigInt(offset), 13)), NAMES.length);
    while (used.has(nameIndex)) nameIndex = (nameIndex + 1) % NAMES.length;
    used.add(nameIndex);
    const name = NAMES[nameIndex];
    const initials = name
      .split(" ")
      .slice(0, 2)
      .map((part) => part[0] ?? "")
      .join("");
    const matchPercent =
      62 + positiveModulo(add(add(mul(seed, 31), mul(BigInt(offset), 19)), mul(BigInt(nameIndex), 7)), 37);
    return {
      id: `${collegeId}-proxy-${offset}-${nameIndex}`,
      rank: offset + 1,
      name,
      matchPercent,
      initials: initials || "SQ",
    };
  });
}

export function placementRank(matchPercent: number, applicants: Applicant[]): number {
  return applicants.filter((applicant) => applicant.matchPercent > matchPercent).length + 1;
}

export function applicantProfile(applicant: Applicant, collegeId: string): ApplicantProfile {
  const seed = Number(stableHash(`${applicant.id}|${collegeId}`) % 100000n);
  const gpaUnweighted = 3.55 + (seed % 45) / 100;
  const gpaWeighted = Math.min(4.85, gpaUnweighted + 0.35 + (seed % 30) / 100);
  const sat = 1320 + (seed % 160);
  const act = seed % 3 === 0 ? 29 + (seed % 7) : null;
  const apCount = 6 + (seed % 9);
  const academics = Math.min(99, Math.max(55, Math.round(gpaUnweighted * 22) + (seed % 8)));
  const testing = Math.min(99, Math.max(50, Math.floor(sat / 16) + (seed % 6)));
  const activities = pick(ACTIVITIES, 3, seed);
  const leadership = pick(LEADERSHIP, 1, seed + 31);
  const awards = pick(AWARDS, 2, seed + 17);
  const activitiesScore = Math.min(99, Math.max(45, activities.length * 18 + leadership.length * 8));
  const essayScore = Math.min(99, Math.max(50, 72 + (seed % 22)));
  const letterScore = Math.min(99, Math.max(55, 78 + (seed % 18)));
  const improvement = Math.min(99, Math.max(48, 70 + (seed % 24)));
  const classSize = 320 + (seed % 280);
  const classRank = Math.max(1, Math.min(classSize, Math.round((1 - gpaUnweighted / 4) * classSize) + 1 + (seed % 5)));
  const overall = Math.min(99, Math.max(applicant.matchPercent - 2, Math.round(gpaUnweighted * 18) + apCount));
  const username = applicant.name.toLowerCase().replace(/[^a-z0-9]/g, "") || "student";
  return {
    username: `@${username}`,
    grade: GRADES[seed % GRADES.length],
    gpa: Math.min(4, gpaUnweighted).toFixed(1),
    sat: String(sat),
    classRank: `${classRank} / ${classSize}`,
    apClasses: pick(AP_CLASSES, apCount, seed + 41),
    metrics: [
      { label: "Academics", score: academics },
      { label: "Testing", score: testing },
      { label: "Activities", score: activitiesScore },
      { label: "Essay", score: essayScore },
      { label: "Rec Letters", score: letterScore },
      { label: "Improvement", score: improvement },
    ],
    weightedGpa: gpaWeighted.toFixed(2),
    satAct: act == null ? String(sat) : `${sat} / ACT ${act}`,
    apCount,
    honors: Math.max(2, apCount - 2),
    clubs: `${Math.max(1, activities.length)} clubs`,
    leadership: leadership.length,
    awards: awards.length,
    essay: essayScore >= 75 ? "Complete" : "In Progress",
    letters: letterScore >= 70 ? "Ready" : "Pending",
    major: MAJORS[seed % MAJORS.length],
    overall,
  };
}
