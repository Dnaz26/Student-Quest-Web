import "@/screens/questy-clips.css";
import type { RankName } from "@/lib/rank";

// Source rectangles on the approved 1774 × 887 design sheets.
const frames = {
  Bronze: ["campus", 42, 130, 332, 614],
  Silver: ["campus", 382, 130, 334, 614],
  Gold: ["campus", 719, 130, 338, 614],
  Platinum: ["campus", 1063, 130, 320, 614],
  Masters: ["campus", 1387, 130, 356, 614],
  discover: ["discover", 37, 123, 311, 506],
  dream: ["dream", 10, 180, 366, 470],
  metrics: ["metrics", 10, 126, 358, 496],
  counseling: ["counseling", 12, 120, 355, 525],
} as const;

export function QuestyPose({pose, className = ""}: {pose: RankName | "discover" | "dream" | "metrics" | "counseling"; className?: string}) {
  const [sheet, x, y, w, h] = frames[pose];
  return <div data-pose={pose} aria-hidden="true" className={`sq-pose ${className}`}>
    <div style={{
      width: `min(100cqw, ${100*w/h}cqh)`,
      aspectRatio: `${w}/${h}`,
      backgroundImage: `url(/questy/${sheet}.png)`,
      backgroundSize: `${177400/w}% ${88700/h}%`,
      backgroundPosition: `${100*x/(1774-w)}% ${100*y/(887-h)}%`,
      backgroundRepeat: "no-repeat"
    }} />
  </div>;
}
