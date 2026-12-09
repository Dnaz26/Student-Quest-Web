import { expect, it } from "vitest";
import { admissionChance } from "./admission";
it("gives selective schools nonzero estimates without making perfect students guaranteed admits", () => {
  for (const rate of [3.61, 3.65, 5, 10]) {
    expect(admissionChance(rate, 86)).toBeGreaterThan(0);
    expect(admissionChance(rate, 100)).toBeLessThan(30);
    for (let score = 1; score <= 100; score++) {
      expect(admissionChance(rate, score)! - admissionChance(rate, score - 1)!).toBeLessThan(2);
    }
  }
});
it("treats missing, zero and invalid rates as unavailable rather than impossible admission", () => {
  for (const rate of [null, 0, -1, 101, NaN, Infinity]) expect(admissionChance(rate, 86)).toBeNull();
});
it("preserves finite, monotonic bounded estimates across the entire score range", () => {
  for (const rate of [0.01, 3.65, 24.2, 40.11, 80, 100]) {
    let previous = 0;
    for (let score = 0; score <= 100; score++) {
      const value = admissionChance(rate, score)!;
      expect(value).toBeGreaterThanOrEqual(previous);
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThan(100);
      previous = value;
    }
  }
});
