import { describe, expect, it } from "vitest";
import { initialProfile, type Profile } from "@/onboarding/types";
import { recomputeScores, displayedScores, overallFromPillars, overallReplacingTesting, OVR_WEIGHTS, NO_TEST_OVR_WEIGHTS, withScoringEvidence } from "./scoring";
import { admissionChance } from "./admission";
import { questyContext } from "./questyApi";
import { essayScreenScore } from "./update";
const profile = (patch: Partial<Profile> = {}): Profile => ({ ...structuredClone(initialProfile), ...patch });

describe("Student OVR contract", () => {
  it("regression: a perfect SAT and ACT alone earn 85 Testing and 10 OVR", () => {
    const p = profile({ sat: "1600", act: "36" });
    expect(recomputeScores(p)).toMatchObject({ testing: 85, overall: 10, academics: 0 });
    expect(questyContext(p).scores).toEqual(recomputeScores(p));
  });
  it("perfect ACT alone also reaches the full standardized allocation", () => {
    expect(recomputeScores(profile({ act: "36" })).testing).toBe(85);
  });
  it("AP/IB fill only their 15% allocation", () => {
    expect(recomputeScores(profile({ apTests: [{ name: "Calculus", score: "5" }] }))).toMatchObject({ testing: 15, overall: 1 });
    expect(recomputeScores(profile({ sat: "1600", apTests: [{ name: "Calculus", score: "5" }], ibTests: [{ name: "Math", score: "7" }] }))).toMatchObject({ testing: 100, overall: 12 });
  });
  it("rejects invalid and blank exams", () => {
    expect(recomputeScores(profile({ act: "36.5", sat: "1601", apTests: [{ name: "A", score: "500" }, { name: "B", score: "" }], ibTests: [{ name: "C", score: "8" }] })).testing).toBe(0);
  });
  it("does not reuse inflated cached totals or deleted pillars", () => {
    const p = profile({ sat: "1600", savedScores: { overall: 100, testing: 100, academics: 100, activities: 100, essay: 100, recommendations: 100, improvement: 100 } });
    expect(displayedScores(p)).toEqual(recomputeScores(p));
    expect(displayedScores({ ...p, sat: "" }).overall).toBe(0);
  });
  it("each top-level pillar is capped at its own weight", () => {
    const empty = { academics: 0, activities: 0, testing: 0, essay: 0, recommendations: 0, improvement: 0 };
    for (const key of Object.keys(empty) as (keyof typeof empty)[]) {
      expect(overallFromPillars({ ...empty, [key]: 100 })).toBe(Math.round(OVR_WEIGHTS[key] * 100));
      expect(overallFromPillars({ ...empty, [key]: 100 }, true)).toBe(Math.round(NO_TEST_OVR_WEIGHTS[key] * 100));
    }
    const full = Object.fromEntries(Object.keys(empty).map(k => [k, 100])) as typeof empty;
    expect(overallFromPillars(full)).toBe(100);
    expect(overallFromPillars(full, true)).toBe(100);
    expect(overallFromPillars({ ...full, academics: NaN, activities: Infinity })).toBe(33);
  });
  it("uses the explicit no-testing formula without deleting stored scores", () => {
    const p = profile({ testOptional: true, sat: "1600", act: "36", gpaUnweighted: "4" });
    expect(recomputeScores(p)).toMatchObject({ academics: 25, testing: 0, overall: 11 });
    expect(overallReplacingTesting(p, 100)).toBe(11);
  });
  it("reserves all four equal academic components", () => {
    const p = profile({ gpaUnweighted: "4", gpaWeighted: "5", classRank: "1 of 100", classes: [{ name: "Calculus", grade: "A", standing: "AP", rigorRating: 10 }] });
    expect(recomputeScores(p)).toMatchObject({ academics: 100, overall: 42 });
    expect(recomputeScores(profile({ gpaUnweighted: "4" })).academics).toBe(25);
    expect(recomputeScores(profile({ gpaUnweighted: "90", gpaUnweightedScale: 100 })).academics).toBe(23);
    expect(recomputeScores(profile({ gpaUnweighted: "6" })).academics).toBe(0);
  });
  it("essay text length is not an assessment", () => {
    const p = profile({ grade: "Senior" });
    p.metrics.commonApp = "word ".repeat(500);
    expect(essayScreenScore(p)).toBe(0);
    expect(recomputeScores({ ...p, essayRatings: [5,5,5,5,5,5] })).toMatchObject({ essay: 100, overall: 8 });
    expect(recomputeScores({ ...p, grade: "Junior", essayRatings: [5,5,5,5,5,5] }).essay).toBe(0);
  });
  it("recommendations apply the 80/20 split", () => {
    const letter = { name: "Mentor", how: "", impact: "", score: 100 };
    expect(recomputeScores(profile({ letters: [letter] })).recommendations).toBe(80);
    expect(recomputeScores(profile({ letters: [{ ...letter, sourceScore: 100 }] })).recommendations).toBe(100);
  });
  it("derived charts and unrelated saves cannot fabricate improvement", () => {
    const p = profile({ sat: "1600", improvementSet: true, improvement: { english: 100, math: 100, science: 100 } });
    p.improvementSeries.academics = [0,100];
    expect(recomputeScores(p).improvement).toBe(0);
    const baseline = profile({ gpaUnweighted: "3" });
    const updated = withScoringEvidence(baseline, { gpaUnweighted: "4" });
    expect(recomputeScores(updated).improvement).toBe(35);
    expect(recomputeScores(withScoringEvidence(updated, { name: "New name" }))).toEqual(recomputeScores(updated));
  });
  it("what-if testing preserves AP/IB contribution", () => {
    const p = profile({ sat: "1400", apTests: [{ name: "Calculus", score: "5" }] });
    expect(overallReplacingTesting(p, 100)).toBe(recomputeScores({ ...p, sat: "1600" }).overall);
  });
  it("uses a smooth provisional admissions model without guarantees", () => {
    expect(admissionChance(20, 75)).toBe(20);
    expect(admissionChance(20, 90)).toBeGreaterThan(20);
    expect(admissionChance(20, 100)).toBeLessThan(100);
    expect(admissionChance(0,100)).toBeNull();
    expect(admissionChance(100,50)).toBeLessThan(100);
    expect(admissionChance(101,50)).toBeNull();
    expect(admissionChance(20,NaN)).toBeNull();
  });
});
