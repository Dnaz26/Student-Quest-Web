/** Build embeddings from allowlisted preferences only; never identity or academic data. */
export function preferenceText(raw: unknown): string {
  const f = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  const pick = (key: string, choices: string[]) => typeof f[key] === "string" && choices.includes(f[key] as string) ? f[key] as string : "";
  return [
    pick("ownership", ["public", "private"]),
    pick("campus", ["urban", "suburban", "rural"]),
    pick("size", ["small", "medium", "large"]),
    f.sports === true ? "college sports" : "", f.research === true ? "research opportunities" : "",
    f.clubs === true ? "student clubs" : "", f.studyAbroad === true ? "study abroad" : "",
    typeof f.nearbyPlaces === "number" && Number.isFinite(f.nearbyPlaces) ? `nearby amenities preference ${Math.max(0, Math.min(10, f.nearbyPlaces))} out of 10` : "",
  ].filter(Boolean).join(". ");
}
