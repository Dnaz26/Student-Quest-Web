import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { publicPageFromPath } from "./publicRoute";

const terms = readFileSync(new URL("../legal/TermsOfService.md", import.meta.url), "utf8");
const privacy = readFileSync(new URL("../legal/PrivacyPolicy.md", import.meta.url), "utf8");

describe("publicPageFromPath", () => {
  it("matches the public pages and leaves app routes alone", () => {
    expect(publicPageFromPath("/privacy")).toBe("privacy");
    expect(publicPageFromPath("/privacy/")).toBe("privacy");
    expect(publicPageFromPath("/support")).toBe("support");
    expect(publicPageFromPath("/support/")).toBe("support");
    expect(publicPageFromPath("/terms")).toBe("terms");
    expect(publicPageFromPath("/terms/")).toBe("terms");
    expect(publicPageFromPath("/")).toBeNull();
    expect(publicPageFromPath("/login")).toBeNull();
  });
});

describe("public legal documents", () => {
  it("keeps draft markers out of the customer pages", () => {
    for (const document of [terms, privacy]) {
      expect(document).not.toMatch(/Partner review|Review appendix|\[VERIFIED|\[PRIVACY|\[SUPPORT|\[CONFIRM|TODO|Noah and Dylan/);
    }
    expect(terms).toContain("https://studentquest.app/terms");
    expect(terms).toContain("support@studentquest.app");
    expect(privacy).toContain("at least 14");
    expect(privacy).toContain("ages 10 through 22");
  });
});
