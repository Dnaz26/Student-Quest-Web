import { describe, expect, it, vi, afterEach } from "vitest";
import { preferenceText } from "./semanticPreference";
import { semanticMatch } from "../../server/semanticMatch";
afterEach(() => vi.unstubAllGlobals());
describe("staged semantic enrichment", () => {
  it("embeds only allowlisted preferences, never identity or test scores", () => {
    expect(preferenceText({ name: "Private Student", sat: "1600", ownership: "public", research: true, size: "large", campus: "urban" })).toBe("public. urban. large. research opportunities");
    expect(preferenceText({ ownership: "Private Student", nearbyPlaces: NaN })).toBe("");
  });
  it("makes no external call while disabled or missing credentials", async () => {
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    expect((await semanticMatch({ enabled: false, openai: "", catalog: "" }, "", {})).status).toBe(503);
    expect(request).not.toHaveBeenCalled();
  });
  it("rejects anonymous calls before spending an embedding request", async () => {
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    expect((await semanticMatch({ enabled: true, openai: "test", catalog: "test" }, "", {})).status).toBe(401);
    expect(request).not.toHaveBeenCalled();
  });
});
