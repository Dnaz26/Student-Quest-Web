export const ADMISSION_LABEL = "Model estimate, not a guaranteed result";

function halfUp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const shifted = value >= 0 ? value + 1e-10 : value - 1e-10;
  return Math.sign(shifted) * Math.round(Math.abs(shifted));
}

function clampChance(value: number): number {
  return Math.min(100, Math.max(0, halfUp(value)));
}

function decayConstant(rate: number): number {
  return 0.04 + 0.03 * ((100 - rate) / 100);
}

export function admissionChance(rate: number | null, userScore: number): number | null {
  if (rate == null || !Number.isFinite(rate) || rate < 0) return null;
  if (rate >= 100) return 100;
  const score = Number.isFinite(userScore) ? userScore : 0;
  const k = decayConstant(rate);
  if (rate === 0) {
    if (score >= 100) return 100;
    const raw = score <= 0 ? 10 * Math.exp(-k * 100) : 10 * Math.exp(-k * (100 - score));
    return clampChance(Math.max(0.5, raw));
  }
  const floor = 100 - rate;
  let raw: number;
  if (score <= 0) raw = Math.max(0.5, 10 * Math.exp(-k * floor));
  else if (score >= floor) raw = Math.min(100, Math.max(10, 10 + ((score - floor) / rate) * 90));
  else raw = Math.max(0.5, 10 * Math.exp(-k * (floor - score)));
  return clampChance(raw);
}
