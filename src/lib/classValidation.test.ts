import { describe, expect, it } from 'vitest';
import { validSchedule } from './classValidation';
const course = (name: string, grade = '') => ({ name, grade, standing: '' });
describe('schedule completion', () => {
  it('blocks empty slots, numeric names and placeholder classes', () => {
    for (const rows of [[], [course('')], [course('44')], [course('Class 1')], [course('', 'A')]]) expect(validSchedule(rows)).toBe(false);
  });
  it('accepts real named courses without inventing grades', () => {
    expect(validSchedule([course('AP Biology'), course('Algebra II', 'A'), course('')])).toBe(true);
  });
  it('blocks incomplete and duplicate entries even beside valid courses', () => {
    expect(validSchedule([course('AP Biology'), course('Class 2')])).toBe(false);
    expect(validSchedule([course('AP Biology'), course(' ap biology ')])).toBe(false);
  });
});
