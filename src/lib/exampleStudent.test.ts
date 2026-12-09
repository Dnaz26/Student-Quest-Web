import { expect, it } from "vitest";
import { initialProfile, type Profile } from "@/onboarding/types";
import { recomputeScores, displayedScores, activityScores } from "./scoring";
import { admissionChance } from "./admission";
import { questyContext } from "./questyApi";
it("runs a complete fictional senior through the production algorithm", () => {
  const student: Profile = {
    ...structuredClone(initialProfile), name: "Alex Example", grade: "Senior",
    gpaUnweighted: "3.9", gpaWeighted: "4.6", gpaUnweightedScale: 4, gpaWeightedScale: 5,
    classRank: "10 of 500", sat: "1500", act: "", gpaPrevious: "3.5",
    classes: [
      { name: "AP Calculus BC", standing: "AP", grade: "A" },
      { name: "AP Physics C", standing: "AP", grade: "A" },
      { name: "AP English Literature", standing: "AP", grade: "A" },
      { name: "AP US History", standing: "AP", grade: "A" },
    ],
    apTests: [{ name: "Calculus", score: "5" }, { name: "Physics", score: "4" }],
    activityCards: [
      { name: "Robotics", role: "Captain", duration: "3", unit: "years", impact: "State competition winner" },
      { name: "Community tutoring", role: "Founder", duration: "2", unit: "years", impact: "Raised $10000 for tutoring" },
      { name: "Science club", role: "President", duration: "3", unit: "years", impact: "Regional competition winner" },
    ],
    essayRatings: [4,4,4,4,4,4],
    letters: [{ name: "Teacher", how: "", impact: "", score: 90, sourceScore: 70 }, { name: "Mentor", how: "", impact: "", score: 85, sourceScore: 60 }],
    improvementEvidence: { gpa: [87.5,97.5], activities: [50,73], rigor: [75,90], classRank: [90,98] },
  };
  const scores = recomputeScores(student);
  expect(displayedScores(student)).toEqual(scores);
  expect(questyContext(student).scores).toEqual(scores);
  expect(scores.overall).toBeGreaterThan(0);
  expect(scores.overall).toBeLessThan(100);
  const schools = [{name:"Harvard",rate:3.65},{name:"Stanford",rate:3.61},{name:"University of Florida",rate:24.2},{name:"Michigan",rate:15.64},{name:"Florida State",rate:24.22},{name:"UCF",rate:40.11}];
  console.log(JSON.stringify({scores,activities:activityScores(student),schools:schools.map(s=>({...s,estimate:admissionChance(s.rate,scores.overall)}))},null,2));
});
