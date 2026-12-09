import { describe, expect, it } from "vitest";
import { profileFromAccount, type AccountView } from "./account";
import { initialProfile } from "@/onboarding/types";
import { recomputeScores } from "./scoring";
const account = (raw = {}) => ({ fullName: "Test Student", grade: "Senior", sat: "1600", act: "36", gpaUnweighted: "", gpaWeighted: "", dreamSchools: [], scoringInputs: raw }) as unknown as AccountView;
describe("restored account scoring", () => {
  it("preserves legacy test inputs when no raw snapshot exists", () => {
    const p = { ...initialProfile, ...profileFromAccount(account()) };
    expect(recomputeScores(p)).toMatchObject({ testing: 85, overall: 10 });
  });
  it("uses saved raw inputs and excludes unrelated snapshot fields", () => {
    const restored = profileFromAccount(account({ sat: "", act: "", pro: true, password: "not-an-input" }));
    expect(restored.sat).toBe("");
    expect(restored.pro).not.toBe(true);
    expect(restored).not.toHaveProperty("password");
    expect(recomputeScores({ ...initialProfile, ...restored }).testing).toBe(0);
  });
});
