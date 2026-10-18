import { admissionChance, ADMISSION_LABEL } from "@/lib/admission";
import { lookupCatalogCollege, type CatalogCollege } from "@/lib/collegeSearch";
import type { ToolId } from "@/lib/counseling";
import { oddsCall } from "@/lib/counseling";
import { displayedScores } from "@/lib/scoring";
import type { Profile } from "@/onboarding/types";

export type FeatureRun = { tool: ToolId; inputs: string[] };

export function featureFromText(text: string): FeatureRun | null {
  const trimmed = text.trim().replace(/[?.!]+$/g, "").replace(/\s+/g, " ");
  const pair = schoolPair(trimmed);
  if (pair) return { tool: "compare", inputs: pair };
  const school = oddsSchool(trimmed);
  if (school) return { tool: "odds", inputs: [school] };
  return null;
}

export async function featureSummary(profile: Profile, run: FeatureRun, signal?: AbortSignal): Promise<string> {
  if (run.tool === "compare" && run.inputs.length >= 2) {
    const [left, right] = await Promise.all([
      lookupCatalogCollege(run.inputs[0], signal).catch(() => null),
      lookupCatalogCollege(run.inputs[1], signal).catch(() => null),
    ]);
    return compareSummary(profile, left, right, run.inputs[0], run.inputs[1]);
  }
  if (run.tool === "odds" && run.inputs[0]) {
    const school = await lookupCatalogCollege(run.inputs[0], signal).catch(() => null);
    return oddsSummary(profile, school, run.inputs[0]);
  }
  return "I opened that tool.";
}

export function compareSummary(profile: Profile, left: CatalogCollege | null, right: CatalogCollege | null, leftLabel: string, rightLabel: string): string {
  const overall = displayedScores(profile).overall;
  const aName = left?.name || leftLabel;
  const bName = right?.name || rightLabel;
  const aChance = admissionChance(left?.acceptancePercent ?? null, overall);
  const bChance = admissionChance(right?.acceptancePercent ?? null, overall);
  const place = (school: CatalogCollege | null) => [school?.city, school?.state].filter(Boolean).join(", ") || "an unlisted campus";
  const rate = (school: CatalogCollege | null) => (school?.acceptancePercent == null ? "an unpublished rate" : `${Math.round(school.acceptancePercent)}%`);
  const major = profile.major?.trim();
  let verdict = "I opened Compare with both schools.";
  if (aChance != null && bChance != null) {
    const gap = Math.abs(aChance - bChance);
    const better = aChance === bChance ? "" : aChance > bChance ? aName : bName;
    const aRate = left?.acceptancePercent;
    const bRate = right?.acceptancePercent;
    const selectiveGap = aRate != null && bRate != null ? Math.abs(aRate - bRate) : 0;
    if (gap >= 5 && better) {
      verdict = `${better} is the better one for you right now because your chance is higher there${major ? `, and your major is ${major}` : ""}.`;
    } else if (selectiveGap >= 10 && aRate != null && bRate != null) {
      const easier = aRate > bRate ? aName : bName;
      const harder = aRate > bRate ? bName : aName;
      verdict = `${easier} is the better one for you right now. ${harder} is much more selective, so treat it as the reach${major ? ` while you study ${major}` : ""}.`;
    } else {
      verdict = `Your chances are close, so keep both${major ? ` and pick the campus where you can study ${major}` : ""}.`;
    }
  }
  const estimate = aChance != null && bChance != null ? ` Your model estimate is ${aChance}% at ${aName} and ${bChance}% at ${bName}. ${ADMISSION_LABEL}.` : "";
  return `${aName} admits ${rate(left)} and is in ${place(left)}. ${bName} admits ${rate(right)} and is in ${place(right)}.${estimate} ${verdict}`;
}

export function oddsSummary(profile: Profile, school: CatalogCollege | null, label: string): string {
  const name = school?.name || label;
  const chance = admissionChance(school?.acceptancePercent ?? null, displayedScores(profile).overall);
  if (chance == null || school?.acceptancePercent == null) {
    return `I opened Odds for ${name}. That school has no published rate, so I will not invent a percent.`;
  }
  return `${name} admits ${Math.round(school.acceptancePercent)}%. Your model estimate is ${chance}%. ${ADMISSION_LABEL}. ${oddsCall(chance)}`;
}

function schoolPair(text: string): [string, string] | null {
  const patterns = [
    /^(?:please |can you |could you )?(?:compare|comparison of|difference between)\s+(.+?)\s+(?:and|vs\.?|versus|or|with)\s+(.+)$/i,
    /^(?:which (?:is|one is) better|what(?:'s| is) better),?\s+(.+?)\s+or\s+(.+)$/i,
    /^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (!match) continue;
    const pair = cleanPair(match[1], match[2]);
    if (pair) return pair;
  }
  return null;
}

function oddsSchool(text: string): string | null {
  const match = text.match(/\b(?:odds|chances?|chance of getting in|get into|get in)\b(?:\s+(?:at|for|into|to|of))?\s+(.+)$/i);
  if (!match) return null;
  const school = match[1].replace(/^(?:at|for|into|to|the)\s+/i, "").trim();
  if (school.length < 2 || school.split(/\s+/).length > 8) return null;
  if (/\b(and|vs\.?|versus)\b/i.test(school)) return null;
  return school;
}

function cleanPair(leftRaw: string, rightRaw: string): [string, string] | null {
  const left = leftRaw.replace(/^(?:the|a)\s+/i, "").trim();
  const right = rightRaw.replace(/^(?:the|a)\s+/i, "").replace(/\s+for me$/i, "").trim();
  if (left.length < 2 || right.length < 2) return null;
  if (left.split(/\s+/).length > 8 || right.split(/\s+/).length > 8) return null;
  return [left, right];
}
