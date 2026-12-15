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
it("shows saved schools first and fills five unique badges", () => {
  const markup = renderToStaticMarkup(<LaunchScene ready score={25} finish={()=>{}}
    schools={[{name:"Test College", domain:null},{name:"Duke University",domain:"duke.edu"}]} />);
  expect(markup.match(/class="dream-medal"/g)).toHaveLength(5);
  expect(markup.match(/title="Duke University"/g)).toHaveLength(1);
  expect(markup.indexOf("Test College")).toBeLessThan(markup.indexOf("Stanford University"));
});
it("features Florida in the default crown without replacing saved schools", () => {
  expect(scene(25)).toContain("/welcome/florida-logo.png");
  expect(scene(25)).not.toContain("miami.png");
  const markup = renderToStaticMarkup(<LaunchScene ready score={25} finish={()=>{}}
    schools={[{name:"Princeton University",domain:"princeton.edu"}]} />);
  expect(markup.match(/title="Princeton University"/g)).toHaveLength(1);
  expect([...markup.matchAll(/title="([^"]+)"/g)][2][1]).toBe("University of Florida");
});
it("places Princeton left and UNC right of the default crown", () => {
  expect([...scene(25).matchAll(/title="([^"]+)"/g)].map(match => match[1])).toEqual([
    "Stanford University", "Princeton University", "University of Florida", "University of North Carolina at Chapel Hill", "Duke University",
  ]);
});
it.each(["Harvard", "USC"])("replaces %s with UNC in the personalized crown", school => {
  const schools = [school, "Stanford", "University of Florida", "Princeton", "Duke"].map(name => ({name,domain:null}));
  const markup = renderToStaticMarkup(<LaunchScene ready score={25} finish={()=>{}} schools={schools}/>);
  expect([...markup.matchAll(/data-school="([^"]+)"/g)].map(match => match[1])).toEqual([
    "stanford.edu", "princeton.edu", "ufl.edu", "unc.edu", "duke.edu",
  ]);
});
