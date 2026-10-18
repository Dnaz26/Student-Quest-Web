export type RankName = "Bronze" | "Silver" | "Gold" | "Platinum" | "Masters";

export type RankTier = {
  name: RankName;
  min: number;
  max: number;
  color: string;
};

export const RANK_TIERS: RankTier[] = [
  { name: "Bronze", min: 0, max: 24, color: "#cd7f32" },
  { name: "Silver", min: 25, max: 49, color: "#c4ccd6" },
  { name: "Gold", min: 50, max: 74, color: "#f5c45c" },
  { name: "Platinum", min: 75, max: 89, color: "#38c7ff" },
  { name: "Masters", min: 90, max: 100, color: "#6058ff" },
];

export function tierFor(ovr: number): RankTier {
  const score = Math.min(100, Math.max(0, Math.floor(ovr)));
  return RANK_TIERS.find((tier) => score >= tier.min && score <= tier.max) ?? RANK_TIERS[0];
}

export function nextTier(tier: RankTier): RankTier | null {
  const index = RANK_TIERS.findIndex((item) => item.name === tier.name);
  return RANK_TIERS[index + 1] ?? null;
}
