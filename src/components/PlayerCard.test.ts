import { describe, expect, it } from "vitest";
import { tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PlayerCard } from "./PlayerCard";
import { DEFAULT_PHOTO_FRAME } from "@/lib/photoFrame";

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

  it.each([
    [18, "bronze", "Bronze"], [49, "silver", "Silver"],
    [68, "gold", "Gold"], [83, "platinum", "Platinum"],
    [96, "diamond", "Diamond"], [100, "diamond", "Diamond"],
  ] as const)("renders live student data at %s OVR with the correct artwork", (ovr, asset, label) => {
    const markup = renderToStaticMarkup(createElement(PlayerCard, {
      name: "Jordan Lee", username: "jordan", photo: "", photoFrame: DEFAULT_PHOTO_FRAME,
      year: "Junior", ovr, onPhoto() {}, onProfile() {}, onRank() {}, onYear() {},
    }));
    expect(markup).toContain(`/rank-cards/${asset}-v1.webp`);
    expect(markup).toContain(`Rank ${label}`);
    expect(markup).toContain(`data-score="${ovr}"`);
    expect(markup).toContain("jordan");
    expect(markup).toContain("JL");
    expect(markup).not.toContain("@bro");
  });
});
