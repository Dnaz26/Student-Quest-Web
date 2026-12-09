import { describe, expect, it } from "vitest";
import { blankFilters, passesHard, rankedDecks, scoreCollege, searchColleges } from "./discover";
import { catalogCollege, uniqueColleges, type CatalogCollege } from "./collegeSearch";
const school: CatalogCollege = { name: "Example", domain: null, city: "Miami", state: "FL", acceptancePercent: 20, averageSat: null, averageAct: null, averageGpa: null, tuition: 10000, totalCostInState: 20000, totalCostOutOfState: 40000, enrollment: 20000, schoolType: "public", setting: "urban", programs: ["Finance"], financialAid: true, campusFormats: ["in-person"], campusLife: ["Big Sports School"], nearbyPlacesScore: 8 };
describe("Discover product contract", () => {
  it("uses 70% admission and 30% preferences", () => {
    const filters = { ...blankFilters(), ownership: "public" as const };
    // OVR90 at a 20% school = 50 model estimate; all active preferences match.
    expect(scoreCollege(school, filters, "forYou", 90, "FL")).toMatchObject({ chance: 34.6, fit: 100, overall: 54 });
  });
  it("keeps soft mismatches eligible and uses the exact 10/30/30/20/10 weights", () => {
    const f = { ...blankFilters(), ownership: "private" as const, campusLife: ["Big Sports School"], campus: "urban" as const, size: "large" as const, nearbyPlaces: 8 };
    expect(passesHard(school,f,"FL")).toBe(true);
    expect(scoreCollege(school,f,"forYou",90,"FL")?.fit).toBe(90);
  });
  it("does not accept missing evidence for a hard filter", () => {
    const base = { ...blankFilters(), major: "Finance" };
    expect(passesHard(school,base,"FL")).toBe(true);
    expect(passesHard({ ...school, programs: [] },base,"FL")).toBe(false);
    expect(passesHard({ ...school, financialAid: null },{ ...blankFilters(), aid: true },"FL")).toBe(false);
    expect(passesHard({ ...school, campusFormats: undefined },{ ...blankFilters(), campusFormat: "online" },"FL")).toBe(false);
    expect(passesHard(school,{ ...blankFilters(), location: "in" },"")).toBe(false);
  });
  it("uses total cost rather than tuition and respects residency", () => {
    const filters = { ...blankFilters(), tuitionMax: 30000 };
    expect(passesHard(school,filters,"Florida")).toBe(true);
    expect(passesHard(school,filters,"NY")).toBe(false);
    expect(passesHard({ ...school, totalCostInState: null },filters,"FL")).toBe(false);
  });
  it("does not rank schools above a better match solely because SAT data exists", () => {
    const a = { ...school, name: "Good fit" };
    const b = { ...school, name: "Bad fit", schoolType: "private", averageSat: 1550 };
    expect(rankedDecks([b,a],{ ...blankFilters(), ownership: "public" },90,"FL").forYou[0].name).toBe("Good fit");
  });
  it("marks unsupported soft evidence as waiting, never a positive match", () => {
    const result = scoreCollege({ ...school, campusLife: undefined },{ ...blankFilters(), campusLife: ["Greek Life"] },"forYou",90,"FL");
    expect(result?.fit).toBe(0);
    expect(result?.waiting).toContain("campus life");
  });
  it("keeps zero values and absent data distinct in catalog normalization", () => {
    expect(catalogCollege({ name: "Test", net_price: "", scorecard_admission_rate: "", estimated_total_cost: 0 },"Test")).toMatchObject({ netCost: null, acceptancePercent: null, totalCostInState: 0 });
  });
});

it("search never returns unrelated schools and respects hard filters", () => {
 const rows = [school, { ...school, name: "Westminster", city: "New Wilmington", state: "PA" }];
 expect(searchColleges(rows, "miami", blankFilters(), 75, "FL").map(hit => hit.college.city)).toEqual(["Miami"]);
 expect(searchColleges(rows, "miami", { ...blankFilters(), location: "in" }, 75, "NY")).toEqual([]);
});
it("deduplicates repeated campuses without merging distinct locations", () => {
 expect(uniqueColleges([school, { ...school, id: "duplicate" }, { ...school, city: "Oxford" }])).toHaveLength(2);
});
it("excludes known non-bachelor schools from recommendations", () => {
 expect(rankedDecks([{ ...school, degreeLevel: 1 }], blankFilters(), 75, "FL").forYou).toEqual([]);
});
