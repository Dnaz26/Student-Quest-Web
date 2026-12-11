import { describe, expect, it } from "vitest";
import { rankDisplayName, scoreGain } from "./scoreCelebration";

describe("saved score celebrations", () => {
  it("uses a subtle gain within a tier", () => {
    expect(scoreGain(29,32)).toEqual({from:29,to:32,delta:3,promoted:false});
  });
  it.each([[24,25],[49,50],[74,75],[89,90],[20,92]])("recognizes rank promotion %s → %s", (before,after) => {
    expect(scoreGain(before,after)?.promoted).toBe(true);
  });
  it("does not celebrate unchanged, decreased, or invalid scores", () => {
    for (const [from,to] of [[32,32],[32,29],[NaN,40],[40,Infinity],[100,105]]) expect(scoreGain(from,to)).toBeNull();
  });
  it("keeps increases within Diamond subtle and displays the correct public rank name", () => {
    expect(scoreGain(90,100)?.promoted).toBe(false);
    expect(rankDisplayName(90)).toBe("Diamond");
    expect(rankDisplayName(75)).toBe("Platinum");
  });
});
