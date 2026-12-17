import type { Profile, DreamSchoolRecord } from '@/onboarding/types';
import { visibleClasses, visibleActivities, testRows } from './update';
import { collegeDomain, collegeSearchAlias } from './collegeSearch';

export type Exam = 'SAT' | 'ACT';
export type School = {
  id: string;
  name: string;
  domain: string | null;
  city?: string;
  state?: string;
  control?: string;
  applications?: number;
  admitted?: number;
  SAT?: number[];
  ACT?: number[];
  gpa?: number[];
  year?: number;
  source?: string;
  enrolledSource?: string;
  prior?: { year: number; applications: number; admitted: number; source: string };
  reportedGpa?: number;
  blind?: boolean;
  note?: string;
};
export type Directory = {
  schools: School[];
  year: number;
  updated: string;
  counts: string;
  scores: string;
  population: string;
};
const overrides: Record<string, Partial<School>> = {
  '186131': {
    prior: {
      year: 2025,
      applications: 42303,
      admitted: 1868,
      source:
        'https://ir.princeton.edu/sites/g/files/toruqf2041/files/documents/CDS_2526_Princeton_v2.pdf#page=8',
    },
    year: 2026,
    applications: 46618,
    admitted: 1892,
    source: 'https://profile.princeton.edu/admission-and-costs',
    enrolledSource:
      'https://ir.princeton.edu/sites/g/files/toruqf2041/files/documents/CDS_2526_Princeton_v2.pdf#page=11',
    SAT: [1490, 1560],
    ACT: [34, 35],
    reportedGpa: 3.96,
    note: 'Fall 2025 enrolled students. GPA weighting is unspecified, so the mean is for context only.',
  },
  '123961': {
    year: 2026,
    applications: 79331,
    admitted: 10006,
    gpa: [3.89, 4],
    SAT: [1490, 1550],
    ACT: [33, 35],
    source: 'https://admission.usc.edu/wp-content/uploads/first-year-student-profile.pdf',
    note: 'Fall admits. Test ranges reflect superscores among submitters.',
  },
  '110662': {
    year: 2025,
    applications: 145085,
    admitted: 13659,
    gpa: [3.95, 4],
    blind: true,
    SAT: undefined,
    ACT: undefined,
    source: 'https://admission.ucla.edu/apply/first-year/first-year-profile/2025',
    note: 'UC calculates GPA from grades 10 and 11. A cumulative GPA is not directly comparable.',
  },
};
let pending: Promise<Directory> | undefined;
export function directory() {
  return (pending ??= import('./dream-data.json?raw')
    .then(({ default: raw }) => {
      const data = JSON.parse(raw);
      if (!Array.isArray(data.schools) || !data.schools.length) throw Error('catalog');
      data.schools = data.schools.map((s: School & { website: string }) => ({
        ...s,
        domain: collegeDomain(s.name, s.website, null),
        ...overrides[s.id],
      }));
      return data as Directory;
    })
    .catch(error => {
      pending = undefined;
      throw error;
    }));
}
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function alias(name: string) {
  return (
    (
      {
        unc: 'University of North Carolina at Chapel Hill',
        uf: 'University of Florida',
        duke: 'Duke University',
        stanford: 'Stanford University',
        princeton: 'Princeton University',
      } as Record<string, string>
    )[key(name)] ||
    collegeSearchAlias(name) ||
    name
  );
}
export function resolveSchool(rows: School[], saved: DreamSchoolRecord): School {
  const name = key(saved.name),
    alt = key(alias(saved.name));
  const match =
    rows.find(s => s.id === saved.id) ??
    rows.find(s => key(s.name) === name) ??
    rows.find(s => key(s.name) === alt);
  if (!match && saved.domain) {
    const domain = saved.domain.toLowerCase().replace(/^www\./, '');
    const candidates = rows.filter(s => s.domain === domain);
    if (candidates.length === 1) return candidates[0];
  }
  return match ?? { id: saved.id, name: saved.name, domain: saved.domain };
}
export function search(rows: School[], text: string) {
  const needle = key(text),
    alt = key(alias(text));
  if (!needle) return [];
  return rows
    .map(s => ({ s, n: key(s.name) }))
    .filter(({ n }) => n.includes(needle) || n.includes(alt))
    .sort(
      (a, b) =>
        Number(b.n === alt) - Number(a.n === alt) ||
        Number(b.n.startsWith(alt)) - Number(a.n.startsWith(alt)) ||
        a.n.length - b.n.length
    )
    .map(x => x.s);
}
export function rate(s: School) {
  const { applications: a, admitted: b } = s;
  return a && b != null && b >= 0 && b <= a ? (100 * b) / a : null;
}
export function record(s: School): DreamSchoolRecord {
  return {
    id: s.id,
    name: s.name,
    domain: s.domain,
    acceptancePercent: rate(s),
    averageSat: s.SAT?.length === 1 ? s.SAT[0] : null,
  };
}
export type Values = { gpa: number | null; score: number | null; aps: number };
export function student(p: Profile, exam: Exam) {
  const scores = testRows(p)
    .filter(t => t.test === exam && !/practice/i.test(t.id))
    .map(t => t.score)
    .filter(
      n =>
        Number.isInteger(n) &&
        (exam === 'SAT' ? n >= 400 && n <= 1600 && n % 10 === 0 : n >= 1 && n <= 36)
    );
  const scale = p.gpaUnweightedScale ?? 4;
  const n = Number(p.gpaUnweighted);
  const raw = p.gpaUnweighted?.trim() && n >= 0 && n <= scale ? n : null;
  const aps = Math.max(
    Number.isInteger(p.apCourseCount) ? p.apCourseCount : 0,
    visibleClasses(p).filter(c => c.rigor === 'AP').length
  );
  const activities = visibleActivities(p);
  const evidence = [
    activities.some(a => /president|captain|chair|founder|director|leader/i.test(a.role)),
    activities.some(a => Number(a.hours) > 0 || Number(a.duration) > 0 || !!a.year),
    activities.some(a => /\d|award|won|raised/i.test(a.impact)),
    activities.some(a => /founded|created|launched|organized/i.test(a.what + ' ' + a.impact)),
  ].filter(Boolean).length;
  const activity = activities.length
    ? ['Developing', 'Developing', 'Moderate', 'Strong', 'Exceptional'][evidence]
    : null;
  return {
    raw,
    scale,
    activity,
    values: {
      gpa: scale === 4 ? raw : null,
      score: scores.length ? Math.max(...scores) : null,
      aps,
    },
  };
}
// Equality and both published endpoints count as a match.
export function historicalRange(s: School) {
  const current = rate(s);
  if (!s.prior || !s.year || current == null) return null;
  const prior = rate({ ...s, ...s.prior });
  if (prior == null) return null;
  return [Math.min(current, prior), Math.max(current, prior)]
    .map(n => n.toFixed(1) + '%')
    .join(' – ');
}
export function opposite(tone: string) {
  return tone === 'red' ? 'green' : tone === 'green' ? 'red' : tone;
}
export function compare(value: number | null, band?: number[]) {
  if (value == null || !band?.length) return 'neutral';
  if (value > band[band.length - 1]) return 'green';
  return value >= band[0] ? 'yellow' : 'red';
}
export function assess(s: School, v: Values, exam: Exam, omit: boolean, activity: string | null) {
  const test = s.blind || omit ? undefined : s[exam];
  const gpa = s.id === '110662' ? undefined : s.gpa;
  const colors = [compare(v.gpa, gpa), compare(v.score, test)].filter(c => c !== 'neutral');
  const level = !colors.length
    ? test && v.score == null
      ? 'Add ' + exam
      : gpa && v.gpa == null
        ? 'Add UW GPA'
        : s.blind
          ? 'Test-free review'
          : omit
            ? 'Scores excluded'
            : 'Profile review'
    : colors.includes('red')
      ? 'Below benchmark'
      : colors.includes('yellow')
        ? 'In range'
        : 'Meets benchmark';
  const r = rate(s);
  // Conservative list-planning heuristic. No probability or rank inputs.
  const badge =
    r == null
      ? 'Review'
      : r < 25
        ? 'Reach'
        : !colors.length || v.gpa == null
          ? 'Review'
          : colors.includes('red')
            ? 'Reach'
            : r >= 75 &&
                !!activity &&
                activity !== 'Developing' &&
                v.gpa >= 3.5 &&
                test?.length === 2 &&
                v.score != null &&
                v.score >= test[1]
              ? 'Safety'
              : 'Target';
  return { badge, level, test, gpa, comparable: colors.length > 0 };
}
