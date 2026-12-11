import { tierFor } from "./rank";

export const SCORE_CELEBRATION_EVENT = "studentquest:score-saved";
export type ScoreGain = { from: number; to: number; delta: number; promoted: boolean };
export function scoreGain(from: number, to: number): ScoreGain | null {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
  const before = Math.max(0, Math.min(100, Math.round(from)));
  const after = Math.max(0, Math.min(100, Math.round(to)));
  if (after <= before) return null;
  return { from: before, to: after, delta: after - before, promoted: tierFor(after).name !== tierFor(before).name };
}
export function celebrateSavedScore(from: number, to: number) {
  const gain = scoreGain(from, to);
  if (gain) window.dispatchEvent(new CustomEvent<ScoreGain>(SCORE_CELEBRATION_EVENT, { detail: gain }));
}
export function rankDisplayName(score: number) {
  const name = tierFor(score).name;
  return name === "Masters" ? "Diamond" : name;
}
