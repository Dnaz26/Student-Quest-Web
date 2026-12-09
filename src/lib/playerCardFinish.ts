import type { RankName } from "./rank";
import { tierFor } from "./rank";

const finishes: Record<RankName, { light: string; base: string; dark: string; glow: string; ink: string; artwork: string }> = {
  Bronze: { light: "#ffd0a8", base: "#d7824d", dark: "#69351e", glow: "rgba(240, 130, 70, .42)", ink: "#211008", artwork: "/rank-cards/bronze-v1.webp" },
  Silver: { light: "#ffffff", base: "#becde0", dark: "#627286", glow: "rgba(185, 209, 239, .38)", ink: "#142030", artwork: "/rank-cards/silver-v1.webp" },
  Gold: { light: "#fff5b0", base: "#f4bd3e", dark: "#9b6311", glow: "rgba(255, 194, 62, .42)", ink: "#241806", artwork: "/rank-cards/gold-v1.webp" },
  Platinum: { light: "#e2ffff", base: "#57dfff", dark: "#167d9d", glow: "rgba(74, 220, 255, .45)", ink: "#052331", artwork: "/rank-cards/platinum-v1.webp" },
  Masters: { light: "#f7ffff", base: "#83d7ff", dark: "#5361c8", glow: "rgba(127, 170, 255, .55)", ink: "#11194a", artwork: "/rank-cards/diamond-v1.webp" },
};

export function playerCardFinishFor(ovr: number) {
  return finishes[tierFor(ovr).name];
}
