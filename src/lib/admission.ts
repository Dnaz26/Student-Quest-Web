export const ADMISSION_LABEL = "Provisional model estimate—not a validated admission probability";
export const ADMISSION_MODEL_VERSION = 2;

/**
 * Acceptance-rate-anchored odds model. Product assumptions, NOT fitted coefficients:
 * OVR 75 anchors to the published institutional rate; each 20 OVR changes odds by e.
 * This avoids the previous hard cutoff and the guarantee at OVR 100.
 * A published institutional rate is not an individual's applicant-pool baseline.
 * Outcome data is required to calibrate this model before probability claims.
 */
export function admissionChance(rate: number | null, userScore: number): number | null {
  if (rate == null || !Number.isFinite(rate) || rate <= 0 || rate > 100 || !Number.isFinite(userScore)) return null;
  const score = Math.max(0, Math.min(100, userScore));
  const baseline = Math.min(0.999, rate / 100);
  const logOdds = Math.log(baseline / (1 - baseline)) + (score - 75) / 20;
  const estimate = 100 / (1 + Math.exp(-logOdds));
  // Display resolution bounds, not confidence bounds. Avoid impossible/guaranteed claims.
  return Math.max(0.1, Math.min(99.9, Math.round((estimate + 1e-10) * 10) / 10));
}
