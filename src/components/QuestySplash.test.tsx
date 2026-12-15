import { renderToStaticMarkup } from "react-dom/server";
import { expect,it } from "vitest";
import { LaunchScene } from "./QuestySplash";
import { RANK_TIERS } from "@/lib/rank";

function scene(score:number, ready=true) {
  return renderToStaticMarkup(<LaunchScene ready={ready} score={score} finish={()=>{}}/>);
}
it.each(RANK_TIERS)("launches with the $name outfit and color", tier => {
  const markup=scene(tier.min);
  expect(markup).toContain(`data-pose="${tier.name}"`);
  expect(markup).toContain(tier.color);
  expect(markup).toContain("/questy/campus.png");
});
it("uses the Bronze outfit at zero OVR",()=>expect(scene(0)).toContain("Bronze"));
it("waits for artwork before starting flight",()=>expect(scene(25,false)).not.toContain("questy-splash-rocket"));
it.each(RANK_TIERS)("keeps the fixed school order at $name rank", tier => {
  const markup = scene(tier.min);
  expect([...markup.matchAll(/data-school="([^"]+)"/g)].map(match => match[1])).toEqual([
    "stanford.edu", "princeton.edu", "ufl.edu", "unc.edu", "duke.edu",
  ]);
});
