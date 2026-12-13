import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { loadDiscoverCatalog } from "./collegeSearch";
import { funDeck } from "./discover";

it("keeps Discover usable when the live catalog returns 503", async () => {
  vi.stubGlobal("fetch", async (url: string) => url === "/scorecard.json"
    ? new Response(readFileSync("public/scorecard.json", "utf8"))
    : new Response(null, { status: 503 }));
  try {
    const rows = await loadDiscoverCatalog();
    expect(rows.length).toBeGreaterThan(5000);
    expect(funDeck(rows).some(row => row.name === "Harvard University")).toBe(true);
    expect(rows.some(row => row.name === "University of Miami")).toBe(true);
  } finally {
    vi.unstubAllGlobals();
  }
});
