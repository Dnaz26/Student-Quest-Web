import { historicalRange, opposite } from './dreamAssessment';
import { it, expect } from 'vitest';
import {
  directory,
  resolveSchool,
  assess,
  student,
  compare,
  rate,
  type School,
} from './dreamAssessment';
import { initialProfile } from '@/onboarding/types';
const school: School = {
  id: 'test',
  name: 'Test',
  domain: null,
  applications: 1000,
  admitted: 800,
  ACT: [24, 31],
};
const values = { gpa: 3.8, score: 32, aps: 6 };
it('rejects incoherent totals and calculates a cohort rate', () => {
  expect(rate({ ...school, applications: 0 })).toBeNull();
  expect(rate({ ...school, admitted: 1001 })).toBeNull();
  expect(rate({ ...school, admitted: 123 })).toBeCloseTo(12.3);
});
it('uses published endpoints and leaves missing values neutral', () => {
  expect([null, 23, 24, 30, 31, 36].map(v => compare(v, school.ACT))).toEqual([
    'neutral',
    'red',
    'yellow',
    'yellow',
    'yellow',
    'green',
  ]);
  expect(compare(4)).toBe('neutral');
});
it('keeps selective schools reaches and requires supporting evidence for safety', () => {
  const badge = (admitted: number, activity: string | null) =>
    assess({ ...school, admitted }, values, 'ACT', false, activity).badge;
  expect(badge(110, 'Strong')).toBe('Reach');
  expect(badge(800, null)).toBe('Target');
  expect(badge(800, 'Strong')).toBe('Safety');
});
it('does not count excluded tests or AP access as a penalty', () => {
  expect(assess(school, { ...values, score: 1, aps: 0 }, 'ACT', true, null).level).toBe(
    'Scores excluded'
  );
  expect(assess({ ...school, blind: true }, values, 'ACT', false, null).test).toBeUndefined();
});
it('avoids weighted conversions and handles AP counts over 20', () => {
  const p = { ...initialProfile, gpaWeighted: '4.8', sat: '400', act: '36', apCourseCount: 22 };
  expect(student(p, 'SAT').values).toEqual({ score: 400, gpa: null, aps: 22 });
  expect(student(p, 'ACT').values.score).toBe(36);
});

it('resolves saved Princeton records against the bundled directory', async () => {
  const { schools } = await directory();
  for (const name of ['Princeton', 'Princeton University', 'Princeton University (NJ)']) {
    const s = resolveSchool(schools, {
      id: 'legacy',
      name,
      domain: 'princeton.edu',
      acceptancePercent: null,
      averageSat: null,
    });
    expect(rate(s)).toBeCloseTo(4.06);
    expect(s.SAT).toEqual([1490, 1560]);
    expect(assess(s, { score: 1600, gpa: 4, aps: 0 }, 'SAT', false, null).badge).toBe('Reach');
  }
});

it('pairs colors and keeps exact matches yellow', () => {
  for (const n of [23, 24, 25]) {
    const tone = compare(n, [24]);
    expect([tone, opposite(tone)]).toEqual(
      n === 24 ? ['yellow', 'yellow'] : n < 24 ? ['red', 'green'] : ['green', 'red']
    );
  }
});
it('uses real annual endpoints only', async () => {
  expect(historicalRange(school)).toBeNull();
  expect(historicalRange((await directory()).schools.find(s => s.id === '186131')!)).toBe(
    '4.1% – 4.4%'
  );
});
