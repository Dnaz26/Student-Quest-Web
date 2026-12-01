import { describe, expect, it } from "vitest";
import { tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";

describe("Home player card rank boundaries", () => {
  it.each([
    [24, "Bronze"], [25, "Silver"],
    [49, "Silver"], [50, "Gold"],
    [74, "Gold"], [75, "Platinum"],
    [89, "Platinum"], [90, "Masters"],
  ] as const)("uses %s OVR as %s", (ovr, rank) => {
    expect(tierFor(ovr).name).toBe(rank);
    expect(playerCardFinishFor(ovr)).toBe(playerCardFinishFor(tierFor(ovr).min));
  });

  it("gives all five ranks distinct card colors", () => {
    expect(new Set([0, 25, 50, 75, 90].map((ovr) => playerCardFinishFor(ovr).base)).size).toBe(5);
  });
});
