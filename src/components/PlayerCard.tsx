import type { CSSProperties } from "react";
import { tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { FramedPhoto } from "@/components/FramedPhoto";
import type { PhotoFrame } from "@/onboarding/types";

type PlayerCardProps = {
  name: string;
  username: string;
  photo: string;
  photoFrame: PhotoFrame;
  year: string;
  ovr: number;
  onPhoto: () => void;
  onProfile: () => void;
  onRank: () => void;
  onYear: () => void;
};

export function PlayerCard({ name, username, photo, photoFrame, year, ovr, onPhoto, onProfile, onRank, onYear }: PlayerCardProps) {
  const tier = tierFor(ovr);
  const finish = playerCardFinishFor(ovr);
  const style = {
    "--rank-light": finish.light,
    "--rank-base": finish.base,
    "--rank-dark": finish.dark,
    "--rank-glow": finish.glow,
    "--rank-ink": finish.ink,
  } as CSSProperties;

  return (
    <section className="sq-player" data-rank={tier.name.toLowerCase()} style={style} aria-label={`${username || name || "Student"} player card, ${tier.name}, ${ovr} OVR`}>
      <div className="sq-player__inner">
        <div className="sq-player__sheen" aria-hidden="true" />
        <button type="button" className="sq-player__photo" aria-label="Choose profile photo" onClick={onPhoto}>
          {photo ? <FramedPhoto src={photo} alt={name ? `${name}'s profile` : "Profile"} frame={photoFrame} /> : <span>{initials(name || username)}</span>}
        </button>
        <button type="button" className="sq-player__username" onClick={onProfile} aria-label="Edit profile">
          @{username.trim() || "username"}
        </button>
        <button type="button" className="sq-player__ribbon" onClick={onRank} aria-label={`Rank ${tier.name}`}>
          {tier.name}
        </button>
        <button type="button" className="sq-player__year" onClick={onYear} aria-label={`School year ${year || "unknown"}`}>
          {year || "YEAR UNKNOWN"}
        </button>
        <div className="sq-player__rating">
          <span className="sq-player__number">{ovr}</span>
          <span className="sq-player__ovr-label">OVR</span>
        </div>
      </div>
    </section>
  );
}

function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") : "•";
}
