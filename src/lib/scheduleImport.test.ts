import { describe, expect, it } from 'vitest';
import { scheduleCandidates, readSchedulePhoto } from './scheduleImport';
import { AP_COURSES } from '../onboarding/apCatalog';
import { recomputeScores } from './scoring';
import { initialProfile } from '../onboarding/types';
describe('academic onboarding', () => {
 it('extracts actual course lines, removes duplicates and ignores administrative text', () => {
  expect(scheduleCandidates('Student name: Alex\n1. Algebra II\n2. AP Biology\nAlgebra II\nTeacher: Science Department\nLunch\nRoom 204')).toEqual(['Algebra II','AP Biology']);
 });
 it('does not invent classes from an unrelated photo', () => { expect(scheduleCandidates('Hello world\n12345')).toEqual([]); });
 it('includes the 43 unique subjects listed by College Board', () => { expect(AP_COURSES).toHaveLength(43); expect(new Set(AP_COURSES.map(c=>c.name)).size).toBe(43); });
 it('ignores scores attached to courses still being taken', () => {
  expect(recomputeScores({...initialProfile, sat:'1600', apTests:[{name:'AP Biology',score:'5',status:'taking'}]}).testing).toBe(85);
  expect(recomputeScores({...initialProfile, sat:'1600', apTests:[{name:'AP Biology',score:'5',status:'completed'}]}).testing).toBe(100);
 });
 it('rejects unsupported uploads before starting OCR', async () => { await expect(readSchedulePhoto({type:'application/pdf',size:10} as File,()=>{})).rejects.toThrow('JPG'); });
});
