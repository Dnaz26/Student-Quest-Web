export type StatedFacts = {
  sat?: string;
  previousSat?: string;
  act?: string;
};

const QUESTION = /\?|^(does|do|did|is|are|can|could|would|should|what|how|why|if)\b/i;
const NOT_NOW = /\b(if i|when i|i wish|i hope|my goal|my target|i want|i plan|my friend|my brother|my sister|my mom|my dad|my parent|someone else|hypothetical|used to|last year)\b/i;

export function factsFromStatement(text: string): StatedFacts | null {
  const trimmed = text.trim();
  if (!trimmed || QUESTION.test(trimmed) || NOT_NOW.test(trimmed)) return null;
  const increased = trimmed.match(/\bincreased from\s+(\d{3,4})\s+to\s+(\d{3,4})\b/i);
  if (increased) {
    const previous = Number(increased[1]);
    const current = Number(increased[2]);
    if (current >= 400 && current <= 1600 && previous >= 400 && previous <= 1600) {
      return { sat: String(current), previousSat: String(previous) };
    }
    return null;
  }
  const sat = trimmed.match(/\bmy sat(?: score)? is\s+(\d{3,4})\b/i);
  if (sat) {
    const value = Number(sat[1]);
    if (value >= 400 && value <= 1600) return { sat: String(value) };
    return null;
  }
  const act = trimmed.match(/\bmy act(?: score)? is\s+(\d{1,2})\b/i);
  if (act) {
    const value = Number(act[1]);
    if (value >= 1 && value <= 36) return { act: String(value) };
  }
  return null;
}
