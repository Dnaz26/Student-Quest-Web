import { useState } from "react";
import type { PhotoFrame } from "@/onboarding/types";
import { photoFrameStyle } from "@/lib/photoFrame";

export function FramedPhoto({ src, alt, frame, onAspect, onError }: { src: string; alt: string; frame: PhotoFrame; onAspect?: (aspect: number) => void; onError?: () => void }) {
  const [aspect, setAspect] = useState(1);
  return (
    <span className="sq-photo-frame">
      <img
        className="sq-photo-frame__image"
        src={src}
        alt={alt}
        draggable={false}
        onError={onError}
        style={photoFrameStyle(frame, aspect)}
        onLoad={(event) => {
          const image = event.currentTarget;
          const next = image.naturalWidth / image.naturalHeight;
          if (Number.isFinite(next) && next > 0) {
            setAspect(next);
            onAspect?.(next);
          }
        }}
      />
    </span>
  );
}
