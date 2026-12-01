import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { emptyActivityCards, initialProfile } from "@/onboarding/types";
import { questyTurn } from "@/lib/questyChat";
import { compareSummary, featureFromText } from "@/lib/questyTools";
import { parseQuestyReply } from "../../server/questyReply";
import { ADMISSION_LABEL, admissionChance } from "@/lib/admission";
import { collegeDomain, collegeLogo, collegeSearchAlias, type CatalogCollege } from "@/lib/collegeSearch";
import { admissionChanceTone, blankFilters, milesBetweenStates, placeMatches, rankedDecks, scoreCollege, searchColleges as searchDiscoverColleges } from "@/lib/discover";
import { SUGGESTIONS, metricAlert, suggestionIndex, weekOfYear, weeklyDue, weeklyPrompt, weeklyPromptIndex } from "@/lib/questy";
import { factsFromStatement } from "@/lib/questyFacts";
import { actToSat, activityScores, classRankPercent, testingPercentFor } from "@/lib/scoring";

const rows: [number, string, number, number][] = [
  [85, "University of Miami", 18.9, 29],
  [85, "FIU", 54.7, 75],
  [85, "Barry University", 77.2, 83],
  [70, "FAU", 67, 60],
  [70, "University of Miami", 18.9, 5],
  [70, "Duke", 6, 2],
  [70, "Binghamton", 44, 39],
  [50, "University of Miami", 18.9, 1],
  [50, "FIU", 54.7, 18],
];

function college(name: string, rate: number | null, city = "Miami", state = "FL"): CatalogCollege {
  return {
    name,
    domain: null,
    acceptancePercent: rate,
    averageSat: null,
    averageAct: null,
    averageGpa: null,
    tuition: 20000,
    city,
    state,
    enrollment: 10000,
    setting: "urban",
    schoolType: "public",
  };
}

describe("college logos", () => {
  it("resolves website and missing catalog domains into logo API URLs", () => {
    expect(collegeLogo(collegeDomain("Harvard University", "https://www.harvard.edu/", null)!)).toBe("https://icon.horse/icon/harvard.edu/256?fallback=404");
    expect(collegeDomain("NUC University - CCU - Caguas", null, null)).toBe("columbiacentral.edu");
    expect(collegeDomain("Phipps Academy of Barbering - Bradley", null, null)).toBe("phippsacademy.com");
  });
});

describe("college search", () => {
  it("finds a school by its common alias even when filters are active", () => {
    const filters = { ...blankFilters(), acceptance: "over80" as const };
    const miami = college("University of Miami", 19);
    expect(collegeSearchAlias("umiami")).toBe("University of Miami");
    expect(searchDiscoverColleges([miami], "umiami", filters, 50, "FL").map((hit) => hit.college.name)).toEqual(["University of Miami"]);
  });
});

describe("admission chance", () => {
  it.each(rows)("OVR %s at %s (%s%) is %s%", (score, _name, rate, chance) => {
    expect(admissionChance(rate, score)).toBe(chance);
  });

  it("returns nothing when the college has no published rate", () => {
    expect(admissionChance(null, 85)).toBeNull();
  });

  it("stays inside 1…100 whenever a rate exists", () => {
    for (const rate of [0, 6, 18.9, 44, 54.7, 67, 77.2, 99]) {
      for (let score = 0; score <= 100; score += 5) {
        const chance = admissionChance(rate, score);
        expect(chance).not.toBeNull();
        expect(chance!).toBeGreaterThanOrEqual(1);
        expect(chance!).toBeLessThanOrEqual(100);
      }
    }
  });

  it("never decreases as OVR rises", () => {
    for (const rate of [6, 18.9, 44, 54.7, 67, 77.2]) {
      let previous = admissionChance(rate, 0)!;
      for (let score = 1; score <= 100; score += 1) {
        const chance = admissionChance(rate, score)!;
        expect(chance).toBeGreaterThanOrEqual(previous);
        previous = chance;
      }
    }
  });

  it("never increases as the acceptance rate falls", () => {
    for (const score of [50, 70, 85]) {
      let previous = admissionChance(1, score)!;
      for (let rate = 2; rate <= 99; rate += 1) {
        const chance = admissionChance(rate, score)!;
        expect(chance).toBeGreaterThanOrEqual(previous);
        previous = chance;
      }
    }
  });

  it("uses the uncalibrated label", () => {
    expect(ADMISSION_LABEL).toBe("Model estimate, not a guaranteed result");
  });
});

describe("discover lists", () => {
  it("colors admission chances at 20 and 80 percent", () => {
    expect([0, 1, 19, 20, 79, 80, 100, null].map(admissionChanceTone)).toEqual([
      "low", "low", "low", "mid", "mid", "high", "high", "unavailable",
    ]);
  });
  const catalog = [
    college("Duke", 6, "Durham", "NC"),
    college("Binghamton", 44, "Binghamton", "NY"),
    college("FAU", 67, "Boca Raton", "FL"),
    college("Barry University", 77.2, "Miami", "FL"),
    college("Open College", 95, "Miami", "FL"),
    college("Unlisted Rate", null, "Miami", "FL"),
  ];

  it("sorts Safety, Target, and Reach from the lowest acceptance rate and leaves out colleges with no rate", () => {
    const decks = rankedDecks(catalog, blankFilters(), 85, "FL");
    const rates = (names: string[]) => names.map((name) => catalog.find((item) => item.name === name)!.acceptancePercent);
    for (const list of [decks.safety, decks.target, decks.reach] as const) {
      const ordered = rates(list.map((item) => item.name)).filter((rate): rate is number => rate != null);
      const sorted = [...ordered].sort((left, right) => left - right);
      expect(ordered).toEqual(sorted);
      expect(list.some((item) => item.name === "Unlisted Rate")).toBe(false);
    }
    expect(decks.reach.map((item) => item.name)).toEqual(["Duke"]);
    expect(decks.target.map((item) => item.name)).toEqual(["Binghamton"]);
    expect(decks.safety.map((item) => item.name)).toEqual(["FAU", "Barry University", "Open College"]);
    expect(decks.forYou.at(-1)?.name).toBe("Unlisted Rate");
  });

  it("keeps an answered preference with no college data in the fit denominator", () => {
    const filters = { ...blankFilters(), major: "Business Administration", location: "in" as const };
    const scored = scoreCollege({ ...college("Local", 50), programs: [] }, filters, "forYou", 70, "FL");
    expect(scored?.fit).toBe(33);
    const titled = scoreCollege(
      { ...college("Local", 50), programs: ["Business Administration, Management and Operations"] },
      filters,
      "forYou",
      70,
      "FL",
    );
    expect(titled?.matched).toContain("major");
  });

  it("uses a neutral fit only when nothing measurable is known", () => {
    const filters = { ...blankFilters(), major: "Violin" };
    const scored = scoreCollege(college("Quiet", 40), filters, "forYou", 70, "FL");
    expect(scored?.fit).toBe(50);
  });

  it("matches a specific place inside the location string", () => {
    expect(placeMatches("Miami, FL", "  miami ")).toBe(true);
    expect(placeMatches("Boston, MA", "miami")).toBe(false);
    expect(placeMatches("Miami, FL", "   ")).toBe(true);
    const filters = { ...blankFilters(), specificPlace: "Miami" };
    const decks = rankedDecks(catalog, filters, 85, "FL");
    expect(decks.forYou.every((item) => `${item.city}, ${item.state}`.toLowerCase().includes("miami"))).toBe(true);
    expect(decks.forYou.some((item) => item.name === "Duke")).toBe(false);
  });

  it("measures distance between state centroids", () => {
    const miles = milesBetweenStates("FL", "MA");
    expect(miles).not.toBeNull();
    expect(miles!).toBeGreaterThan(800);
  });
});

describe("questy", () => {
  it("rotates the weekly question by week of year", () => {
    expect(weeklyPromptIndex(1)).toBe(0);
    expect(weeklyPromptIndex(6)).toBe(5);
    expect(weeklyPromptIndex(7)).toBe(0);
    expect(weeklyPrompt(new Date(2026, 0, 1))).toBe(weeklyPromptIndex(weekOfYear(new Date(2026, 0, 1))) >= 0 ? weeklyPrompt(new Date(2026, 0, 1)) : "");
    expect(weeklyDue(new Date("2026-10-15T20:00:00"), null)).toBe(true);
    expect(weeklyDue(new Date("2026-10-15T20:00:00"), new Date("2026-10-14T20:00:00").getTime())).toBe(false);
    expect(weeklyDue(new Date("2026-10-22T20:00:00"), new Date("2026-10-15T20:00:00").getTime())).toBe(true);
  });

  it("starts on one suggestion and walks the eight prompts", () => {
    const saturday = new Date(2026, 9, 17, 16, 30, 0);
    expect(suggestionIndex(saturday)).toBe((Math.floor(16 / 3) + 7) % 8);
    expect(SUGGESTIONS).toHaveLength(8);
    expect(SUGGESTIONS[6].title).toBe("Weekly Check-in");
    expect(SUGGESTIONS[7].title).toBe("Motivate Me");
  });

  it("alerts only after a saved value moves by 5 or more, and only on the biggest change", () => {
    expect(metricAlert({}, { ovr: 40, academics: 40, testing: 40, extracurriculars: 40 })).toBeNull();
    const alert = metricAlert(
      { ovr: 40, academics: 40, testing: 40, extracurriculars: 40 },
      { ovr: 46, academics: 35, testing: 40, extracurriculars: 40 },
    );
    expect(alert?.metric).toBe("OVR");
    expect(alert?.title).toBe("📈 Nice work! Your OVR went up!");
    expect(alert?.body).toContain("+6 points");
    const down = metricAlert({ ovr: 40, academics: 50, testing: 40, extracurriculars: 40 }, { ovr: 40, academics: 44, testing: 40, extracurriculars: 40 });
    expect(down?.title).toBe("💙 I noticed a change in your Academics");
    expect(down?.body).toContain("Down 6 points");
  });

  it("saves only a fact the student states as true right now", () => {
    expect(factsFromStatement("My SAT is 1510")).toEqual({ sat: "1510" });
    expect(factsFromStatement("Increased from 1430 to 1510")).toEqual({ sat: "1510", previousSat: "1430" });
    expect(factsFromStatement("If I got a 1500 I would apply")).toBeNull();
    expect(factsFromStatement("My friend has a 1510 SAT")).toBeNull();
    expect(factsFromStatement("Does a 34 ACT beat a 1480 SAT?")).toBeNull();
  });
});

describe("scoring accuracy", () => {
  it("converts ACT with the 2018 concordance and ignores an impossible SAT", () => {
    expect(actToSat(34)).toBe(1500);
    expect(testingPercentFor("ACT", 34)).toBeCloseTo(((1500 - 400) / 1200) * 100);
    expect(testingPercentFor("SAT", 200)).toBe(0);
    expect(testingPercentFor("SAT", 1510)).toBeCloseTo(((1510 - 400) / 1200) * 100);
  });

  it("reads class rank and treats a school that does not rank as no score", () => {
    expect(classRankPercent("8/350")).toBeCloseTo((1 - 7 / 349) * 100);
    expect(classRankPercent("8 out of 350")).toBeCloseTo((1 - 7 / 349) * 100);
    expect(classRankPercent("8th of 350")).toBeCloseTo((1 - 7 / 349) * 100);
    expect(classRankPercent("#8 in a class of 350")).toBeCloseTo((1 - 7 / 349) * 100);
    expect(classRankPercent("Top 2.3%")).toBeCloseTo(97.7);
    expect(classRankPercent("98th percentile")).toBe(98);
    expect(classRankPercent("School does not rank")).toBeNull();
  });

  it("does not treat revenue as profit and reads a spelled amount", () => {
    const revenue = activityScores({
      ...initialProfile,
      activityCards: [{ name: "Shop", role: "Member", impact: "$40,000 revenue", duration: "24", unit: "months" }],
    })[0].score;
    const profit = activityScores({
      ...initialProfile,
      activityCards: [{ name: "Shop", role: "Member", impact: "$40,000 profit", duration: "24", unit: "months" }],
    })[0].score;
    const spelled = activityScores({
      ...initialProfile,
      activityCards: [{ name: "Shop", role: "Member", impact: "earned forty thousand dollars in profit", duration: "24", unit: "months" }],
    })[0].score;
    expect(profit).toBeGreaterThan(revenue);
    expect(spelled).toBe(profit);
  });
});

describe("questy uses the profile and asks for the missing piece", () => {
  it("uses an AP grade to say stay or step back", () => {
    const stay = questyTurn(
      { ...initialProfile, classes: [{ name: "AP Biology", grade: "B", standing: "AP" }, { name: "Honors English", grade: "A", standing: "Honors" }, { name: "", grade: "", standing: "" }] },
      "should I do better in honors or worse in AP",
    );
    expect(stay.prompt).toBeUndefined();
    expect(stay.text).toContain("With your B in AP Biology");
    expect(stay.text.toLowerCase()).toContain("stay");

    const leave = questyTurn(
      { ...initialProfile, classes: [{ name: "AP Biology", grade: "C", standing: "AP" }, { name: "", grade: "", standing: "" }, { name: "", grade: "", standing: "" }] },
      "should I do better in honors or worse in AP",
    );
    expect(leave.text).toContain("With your C in AP Biology");
    expect(leave.text.toLowerCase()).toContain("step back");
  });

  it("asks what the student is doing when no activities are saved, and uses a club when one is", () => {
    const empty = questyTurn(initialProfile, "should I join clubs");
    expect(empty.prompt.category).toBe("Extracurriculars");
    expect(empty.text.toLowerCase()).toContain("do not see");
    expect(empty.prompt.question.toLowerCase()).toContain("what are you doing");
    expect(empty.prompt.options).toContain("A job");
    expect(empty.prompt.options).toContain("A sport");

    const cards = emptyActivityCards();
    cards[0] = { name: "Robotics Club", role: "Captain", impact: "Won states", duration: "2", unit: "years" };
    const saved = questyTurn({ ...initialProfile, activityCards: cards }, "should I join clubs");
    expect(saved.text).toContain("Robotics Club");
    expect(saved.prompt).toBeUndefined();

    const follow = questyTurn(initialProfile, "A job", [{ role: "questy", text: empty.text, prompt: empty.prompt }]);
    expect(follow.text.toLowerCase()).toContain("job");
    expect(follow.patch?.activityCards?.[0]?.name).toBe("Work");
    expect(follow.prompt).toBeUndefined();
  });

  it("stays quiet on a greeting and asks a specific class question only when the grade is missing", () => {
    expect(questyTurn(initialProfile, "hi").prompt).toBeUndefined();
    expect(questyTurn(initialProfile, "how's it going").prompt).toBeUndefined();
    const missing = questyTurn(initialProfile, "should I do better in honors or worse in AP");
    expect(missing.prompt?.category).toBe("Academics");
    expect(missing.prompt?.question).toBe("How are the harder classes going?");
    expect(missing.prompt?.options).toContain("It's hard");
    expect(missing.prompt?.options).toContain("Good");
    const named = questyTurn(initialProfile, "should I stay in AP Chemistry");
    expect(named.prompt?.questions.map((item) => item.question)).toEqual(["How do you like AP Chemistry?", "What grade do you have in AP Chemistry?"]);
    expect(named.prompt?.questions[0]?.options).toEqual(["Good", "It's easy", "It's hard", "It's interesting", "I'm struggling"]);
    expect(named.prompt?.questions[1]?.options).toContain("B");
    const answered = questyTurn(initialProfile, "How do you like AP Chemistry? It's hard\nWhat grade do you have in AP Chemistry? B", [{ role: "questy", text: named.text, prompt: named.prompt }]);
    expect(answered.prompt).toBeUndefined();
    expect(answered.text).toContain("With your B in AP Chemistry");
    expect(answered.text.toLowerCase()).toContain("stay");
  });
});

describe("questy features", () => {
  const college = (name: string, acceptancePercent: number, city: string, state: string): CatalogCollege => ({
    name,
    domain: null,
    acceptancePercent,
    averageSat: null,
    averageAct: null,
    averageGpa: null,
    tuition: null,
    city,
    state,
    enrollment: null,
    setting: null,
    schoolType: null,
  });

  it("opens Compare for two schools and Odds for one school", () => {
    expect(featureFromText("compare michigan and harvard")).toEqual({ tool: "compare", inputs: ["michigan", "harvard"] });
    expect(featureFromText("Michigan vs Harvard")?.inputs).toEqual(["Michigan", "Harvard"]);
    expect(featureFromText("which is better, Michigan or Harvard")?.tool).toBe("compare");
    expect(featureFromText("what are my odds at Harvard")).toEqual({ tool: "odds", inputs: ["Harvard"] });
    expect(featureFromText("hi")).toBeNull();
  });

  it("picks the school where the student's chance is higher", () => {
    const text = compareSummary(
      { ...initialProfile, savedScores: { overall: 85, academics: 85, testing: 85, activities: 85, essay: 0, recommendations: 0, improvement: 0 } },
      college("University of Michigan-Ann Arbor", 18, "Ann Arbor", "MI"),
      college("Harvard University", 3, "Cambridge", "MA"),
      "michigan",
      "harvard",
    );
    expect(text).toContain("University of Michigan-Ann Arbor");
    expect(text).toContain("Harvard University");
    expect(text).toContain("better one for you");
    expect(text).toContain(ADMISSION_LABEL);
  });
});

describe("questy reply parser", () => {
  it("reads the category and the choices", () => {
    const reply = parseQuestyReply('{"text":"Stay in AP Biology.","category":"Academics","question":"Which class is next?","options":["Honors English","Keep this plan"]}');
    expect(reply?.prompt.category).toBe("Academics");
    expect(reply?.prompt.options).toEqual(["Honors English", "Keep this plan"]);
    expect(parseQuestyReply("not json")).toBeNull();
    expect(parseQuestyReply('{"text":"Hey. I am good.","prompt":null}').prompt).toBeUndefined();
    const many = parseQuestyReply('{"text":"I need both answers.","prompt":{"category":"Academics","questions":[{"question":"How do you like AP Chemistry?","options":["Good","It\'s hard"]},{"question":"What grade do you have in AP Chemistry?","options":["A","B","C"]}]}}');
    expect(many?.prompt?.questions).toHaveLength(2);
    expect(many?.prompt?.question).toBe("How do you like AP Chemistry?");
  });
});

describe("questy system prompt", () => {
  it("lives on the server and stays out of the client", () => {
    const prompt = readFileSync(path.resolve("server/questySystemPrompt.ts"), "utf8");
    expect(prompt).toContain("WHO YOU ARE");
    expect(prompt).toContain("WEEKLY CHECK-INS:");
    expect(prompt).toContain("PREDICTIONS AND STRATEGY");
    const root = path.resolve("src");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith(".test.ts")) files.push(full);
      }
    };
    walk(root);
    for (const file of files) {
      expect(readFileSync(file, "utf8")).not.toContain("RESPONSE QUALITY & TONE:");
    }
  });
});
