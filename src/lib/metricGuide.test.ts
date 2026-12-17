import { it, expect } from 'vitest';
import { initialProfile } from '@/onboarding/types';
import { buildPatch, extra, prompts, issueFor } from './metricGuide';
import { metricsOf } from './update';
it('retains ongoing AP work without creating a transcript grade', () => {
  const p = {
    ...initialProfile,
    ...buildPatch(initialProfile, 'Academics', 'course1', {
      name: 'AP Calculus AB',
      grade: 'In progress',
      rigor: 'AP',
      schoolYear: 'Senior',
      teacher: '',
    }),
  };
  expect(p.apCourseCount).toBe(1);
  expect(metricsOf(p).classes[0].grade).toBe('');
  expect(extra(p, 'Academics', 'course1').grade).toBe('In progress');
  const updated = {
    ...p,
    ...buildPatch(p, 'Academics', 'course1', {
      name: 'AP Calculus AB',
      grade: 'A',
      rigor: 'AP',
      schoolYear: 'Senior',
      teacher: '',
    }),
  };
  expect(extra(updated, 'Academics', 'course1').grade).toBeUndefined();
  expect(updated.apCourseCount).toBe(1);
});
it('asks for a follow-up only while a letter is pending', () => {
  const fields = (status: string) =>
    prompts('Rec Letters', 'one', { status })
      .flat()
      .map(f => f.key);
  expect(fields('Requested')).toContain('follow');
  expect(fields('Received')).not.toContain('follow');
});
it('does not confuse a target with an official result', () => {
  const d = {
    test: 'SAT',
    score: '1410',
    goal: '1510',
    date: '2026-10-05',
    plan: 'Retake this exam',
  };
  const p = { ...initialProfile, ...buildPatch(initialProfile, 'Testing', 't', d) };
  expect(p.sat).toBe('1410');
  expect(extra(p, 'Testing', 't').goal).toBe('1510');
  expect(issueFor('Testing', 't', { ...d, goal: '1610' })).toBeTruthy();
});
it('keeps practice scores out of official totals and comparisons', () => {
  const p = { ...initialProfile, sat: '1350' };
  const next = {
    ...p,
    ...buildPatch(p, 'Testing', 'p1', { source: 'Practice', test: 'SAT', score: '1580' }),
  };
  expect(next.sat).toBe('1350');
  expect(metricsOf(next).tests.find(t => t.id === 'p1')?.practice).toBe(true);
  expect(
    issueFor('Testing', 'p1', { test: 'SAT', score: '1580', math: '800', reading: '760' })
  ).toBeTruthy();
});
it('distinguishes unanswered course counts from confirmed zeros', () => {
  const d = extra(initialProfile, 'Academics', 'gpa');
  expect(d.ap).toBe('');
  const p = {
    ...initialProfile,
    ...buildPatch(initialProfile, 'Academics', 'gpa', { ...d, gpa: '3.6', ap: '0' }),
  };
  expect(extra(p, 'Academics', 'gpa').ap).toBe('0');
  expect(extra(p, 'Academics', 'gpa').ib).toBe('');
});
it('keeps class grades separate from AP results and allows edits', () => {
  const course = {
    name: 'AP Biology',
    rigor: 'AP',
    teacher: '',
    schoolYear: 'Junior',
    grade: 'A',
    exam: 'Score received',
    examScore: '4',
  };
  const p = { ...initialProfile, ...buildPatch(initialProfile, 'Academics', 'bio', course) };
  expect(p.apTests[0].score).toBe('4');
  expect(p.metrics.classes[0].grade).toBe('A');
  const changed = buildPatch(p, 'Academics', 'bio', { ...course, examScore: '5' });
  expect(changed.apTests?.map(e => e.score)).toEqual(['5']);
  expect(issueFor('Academics', 'bio', { ...course, examScore: '6' })).toBeTruthy();
});

import { guideTopics } from './metricGuide';
it('places each question in exactly one section, including conditional follow-ups', () => {
  for (const [section, id, d] of [
    ['Academics', 'gpa', { weight: 'Yes' }],
    ['Academics', 'bio', { rigor: 'AP', exam: 'Score received' }],
    ['Testing', 't', { test: 'SAT', plan: 'Retake this exam' }],
    ['Activities', 'a', {}],
    ['Essays', 'e', {}],
    ['Rec Letters', 'r', { status: 'Requested' }],
  ] as const) {
    const groups = guideTopics(section, id, d);
    expect(groups.flatMap(t => t.questions.map(q => q.key)).sort()).toEqual(
      prompts(section, id, d)
        .flat()
        .map(q => q.key)
        .sort()
    );
    expect(groups.flatMap(t => t.remaining).every(q => !q.optional)).toBe(true);
  }
});
