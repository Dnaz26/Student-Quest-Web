/** Provisional legacy relationship rubric; not an AI or school-cohort assessment. */
export function recommenderScore(did: string, relationship: string): number {
  const text = relationship.trim();
  const years = Number(text.match(/(\d+(?:\.\d+)?)\s*years?/)?.[1] ?? 0);
  const months = Number(text.match(/(\d+(?:\.\d+)?)\s*months?/)?.[1] ?? 0);
  const words = text.split(/\s+/).filter(Boolean).length;
  const length = Math.min(100, Math.round(years * 20 + months * 1.5 + Math.min(40, words * 3)));
  const strength = /mentor|close|trust|strong|known|recommend|outstanding|exceptional|care|support/i.test(text) ? 90 : Math.min(70, words * 8);
  const specific = Math.min(100, did.trim().split(/\s+/).filter(Boolean).length * 10);
  if (!text && !did.trim()) return 0;
  return Math.round((length + strength + specific) / 3);
}

