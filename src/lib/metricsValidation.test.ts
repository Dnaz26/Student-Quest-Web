import { describe, expect, it } from "vitest";
import { numberError, personNameError, validateMetricsDraft } from "./metricsValidation";
import { patchFor } from "./metricsEntry";
import { initialProfile, emptyMetrics } from "@/onboarding/types";
import { testRows } from "./update";

describe("metric input validation", () => {
  const gpa = (value: string, type="unweighted", scale="4") => validateMetricsDraft("Academics","gpa",{gpa:value,type,scale});
  it.each(["-9.5","4.01","9.5","NaN","Infinity","1e0",""," ","0x4","3.999"])("rejects invalid unweighted GPA %s", value => expect(gpa(value)).not.toBe(""));
  it.each(["0","0.00","3.85","4","4.00"])("accepts valid unweighted GPA %s", value => expect(gpa(value)).toBe(""));
  it("does not let another scale bypass the unweighted limit", () => {
    expect(gpa("5","unweighted","6")).not.toBe("");
    expect(gpa("4.8","weighted","5")).toBe("");
    expect(gpa("5.01","weighted","5")).not.toBe("");
    expect(gpa("4","weighted","900")).not.toBe("");
  });
  it.each(["12345","fake name","test","asdf","!!!","https://example.com","aaaaa",""])("rejects invalid name %s", name => expect(personNameError(name)).not.toBe(""));
  it.each(["Dr. María O’Neill","李明","Prince","Anne-Marie Smith","D’Arcy","José García"])("accepts international name %s", name => expect(personNameError(name)).toBe(""));
  it("validates SAT, ACT and weekly hours", () => {
    for(const score of ["399","1601","1535","1400.5","-1200"]) expect(validateMetricsDraft("Testing","test",{test:"SAT",score})).not.toBe("");
    expect(validateMetricsDraft("Testing","test",{test:"SAT",score:"1530"})).toBe("");
    expect(validateMetricsDraft("Testing","test",{test:"ACT",score:"35.5"})).not.toBe("");
    expect(validateMetricsDraft("Testing","test",{test:"ACT",score:"36"})).toBe("");
    expect(numberError("169","Hours",0,168)).not.toBe("");
    expect(numberError("-1","Hours",0,168)).not.toBe("");
    expect(numberError("2.5","Hours",0,168)).toBe("");
  });
  it("checks required content, status, and lengths", () => {
    expect(validateMetricsDraft("Rec Letters","recommender",{name:"Jane Smith",did:"",relationship:"",status:"Requested"})).not.toBe("");
    expect(validateMetricsDraft("Rec Letters","recommender",{name:"Jane Smith",did:"",relationship:"Math teacher",status:"Requested"})).toBe("");
    expect(validateMetricsDraft("Rec Letters","recommender",{name:"Jane Smith",did:"",relationship:"Math teacher",status:"invented"})).not.toBe("");
    expect(validateMetricsDraft("Academics","course",{name:"44",grade:"A",rigor:"AP",teacher:""})).not.toBe("");
    expect(validateMetricsDraft("Essays","essay",{title:"My story",body:"a".repeat(20001)})).not.toBe("");
  });
});
describe("saving edited test records", () => {
  it("replaces an onboarding SAT instead of retaining the old high score", () => {
    const profile = {...initialProfile,sat:"1550",act:"34",metrics:emptyMetrics()};
    const patch = patchFor(profile,"Testing","onboard-sat",{test:"SAT",score:"1400"});
    expect(patch.sat).toBe("1400");
    expect(patch.act).toBe("34");
    expect(testRows({...profile,...patch}).filter(row=>row.test==="SAT")).toHaveLength(1);
  });
  it("changing a record's test type clears a removed score", () => {
    const profile = {...initialProfile,sat:"1550",metrics:emptyMetrics()};
    const patch = patchFor(profile,"Testing","onboard-sat",{test:"ACT",score:"33"});
    expect(patch.sat).toBe("");
    expect(patch.act).toBe("33");
  });
  it("preserves other legitimate attempts when a score is corrected", () => {
    const profile={...initialProfile,sat:"1550",metrics:{...emptyMetrics(),tests:[{id:"a",test:"SAT" as const,score:1550},{id:"b",test:"SAT" as const,score:1500}]}};
    const patch=patchFor(profile,"Testing","a",{test:"SAT",score:"1400"});
    expect(patch.sat).toBe("1500");
    expect(patch.metrics?.tests).toHaveLength(2);
  });
});

it("keeps an AP class in progress and updates the same record when graded", () => {
  const profile = {...initialProfile, classes: [], metrics: emptyMetrics()};
  const draft = {name:"AP Biology", rigor:"AP", schoolYear:"Junior", grade:"", teacher:""};
  expect(validateMetricsDraft("Academics","course",draft)).toBe("");
  const saved = patchFor(profile,"Academics","bio",draft);
  expect(saved.metrics?.classes[0]).toMatchObject({schoolYear:"Junior", complete:false, entries:[]});
  const graded = patchFor({...profile,...saved},"Academics","bio",{...draft,grade:"A"});
  expect(graded.metrics?.classes).toHaveLength(1);
  expect(graded.metrics?.classes[0]).toMatchObject({complete:true,grade:"A",rigor:"AP"});
  expect(graded.apCourseCount).toBe(1);
});
