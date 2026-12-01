import type { CSSProperties } from "react";
import type { PhotoFrame } from "@/onboarding/types";

export const DEFAULT_PHOTO_FRAME: PhotoFrame = { x: 0, y: 0, zoom: 1 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function readPhotoFrame(value: unknown): PhotoFrame {
  if (!value || typeof value !== "object") return { ...DEFAULT_PHOTO_FRAME };
  const frame = value as Partial<PhotoFrame>;
  return {
    x: Number.isFinite(frame.x) ? clamp(frame.x!, -2, 2) : 0,
    y: Number.isFinite(frame.y) ? clamp(frame.y!, -2, 2) : 0,
    zoom: Number.isFinite(frame.zoom) ? clamp(frame.zoom!, 1, 3) : 1,
  };
}

export function boundPhotoFrame(frame: PhotoFrame, aspect: number): PhotoFrame {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const zoom = clamp(frame.zoom, 1, 3);
  const width = Math.max(1, safeAspect) * zoom;
  const height = Math.max(1, 1 / safeAspect) * zoom;
  return {
    x: clamp(frame.x, (1 - width) / 2, (width - 1) / 2),
    y: clamp(frame.y, (1 - height) / 2, (height - 1) / 2),
    zoom,
  };
}

export function photoFrameStyle(frame: PhotoFrame, aspect: number): CSSProperties {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const width = Math.max(1, safeAspect) * frame.zoom;
  const height = Math.max(1, 1 / safeAspect) * frame.zoom;
  return {
    width: `${width * 100}%`,
    height: `${height * 100}%`,
    left: `calc(50% + ${frame.x * 100}%)`,
    top: `calc(50% + ${frame.y * 100}%)`,
  };
}
