import type { RankName } from "./rank";
import { tierFor } from "./rank";

const finishes: Record<RankName, { light: string; base: string; dark: string; glow: string; ink: string }> = {
  Bronze: { light: "#ffd0a8", base: "#d7824d", dark: "#69351e", glow: "rgba(240, 130, 70, .42)", ink: "#211008" },
  Silver: { light: "#ffffff", base: "#becde0", dark: "#627286", glow: "rgba(185, 209, 239, .38)", ink: "#142030" },
  Gold: { light: "#fff5b0", base: "#f4bd3e", dark: "#9b6311", glow: "rgba(255, 194, 62, .42)", ink: "#241806" },
  Platinum: { light: "#e2ffff", base: "#57dfff", dark: "#167d9d", glow: "rgba(74, 220, 255, .45)", ink: "#052331" },
  Masters: { light: "#f2baff", base: "#c05bff", dark: "#6922a9", glow: "rgba(190, 74, 255, .5)", ink: "#240735" },
};

export function playerCardFinishFor(ovr: number) {
  return finishes[tierFor(ovr).name];
}
