import type { Profile, ActivityDetail } from '@/onboarding/types';
/** Keep index-keyed activity details attached to their original activity after deletion. */
export function replaceActivityNames(profile: Profile, category: string, names: string[]): Partial<Profile> {
 const details = Object.fromEntries(Object.entries(profile.details).filter(([key]) => !key.startsWith(`${category}#`)));
 names.forEach((name,index) => {
  const oldIndex = (profile.activities[category] ?? []).indexOf(name);
  const detail = profile.details[`${category}#${oldIndex}`];
  if (detail) details[`${category}#${index}`] = detail;
 });
 return {activities:{...profile.activities,[category]:names},details};
}

export function completeActivityDetail(d: ActivityDetail | undefined): d is ActivityDetail {
 return !!d && !!d.role?.trim() && d.impact.trim().length >= 10 && Number.isFinite(d.duration) && d.duration > 0 && d.duration <= (d.unit === 'years' ? 12 : 144) && Number.isFinite(d.hours) && d.hours >= 0 && d.hours <= 168;
}
