import type { ClassSlot } from '@/onboarding/types';
export function validCourseName(name: string): boolean {
  const value = name.trim();
  return value.length >= 3 && value.length <= 120 && /[a-z]{3}/i.test(value) && !/^(class|course|test|placeholder|unknown|n\/?a|none|asdf)(\s*\d*)?$/i.test(value);
}
export function validSchedule(classes: ClassSlot[]): boolean {
  const entered = classes.filter(c => c.name.trim() || c.grade.trim());
  return entered.length > 0 && entered.every(c => validCourseName(c.name)) && new Set(entered.map(c => c.name.trim().toLowerCase())).size === entered.length;
}
