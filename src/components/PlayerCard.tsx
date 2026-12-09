import { useState, type CSSProperties } from "react";
import { tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { FramedPhoto } from "@/components/FramedPhoto";
import type { PhotoFrame } from "@/onboarding/types";
import "./player-card.css";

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
  readOnly?: boolean;
  artwork?: string;
};

export function PlayerCard({ name, username, photo, photoFrame, ovr, onPhoto, onProfile, onRank, readOnly = false, artwork }: PlayerCardProps) {
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const tier = tierFor(ovr);
  const rankLabel = tier.name === "Masters" ? "Diamond" : tier.name;
  const finish = playerCardFinishFor(ovr);
  const cardArtwork = artwork ?? finish.artwork;
  const style = {
    "--rank-light": finish.light,
    "--rank-base": finish.base,
    "--rank-dark": finish.dark,
    "--rank-glow": finish.glow,
    "--rank-ink": finish.ink,
    "--rank-artwork": `url("${cardArtwork}")`,
  } as CSSProperties;

  return (
    <section className="sq-player sq-rank-card" data-rank={tier.name.toLowerCase()} style={style} aria-label={`${username || name || "Student"} player card, ${rankLabel}, ${ovr} OVR`}>
      <img className="sq-rank-card__art" src={cardArtwork} alt="" aria-hidden="true" draggable={false} width={972} height={1620} />
      <div className="sq-rank-card__content">
        <div className="sq-rank-card__brand" aria-hidden="true">StudentQuest</div>
        <button disabled={readOnly} type="button" className="sq-rank-card__photo" aria-label="Choose profile photo" onClick={onPhoto}>
          {photo && failedPhoto !== photo ? <FramedPhoto src={photo} alt={name ? `${name}'s profile` : "Profile"} frame={photoFrame} onError={() => setFailedPhoto(photo)} /> : <span className="sq-rank-card__initials">{initials(name || username)}</span>}
        </button>
        <button disabled={readOnly} type="button" className={`sq-rank-card__username${username.trim().length > 18 ? " sq-rank-card__username--long" : ""}`} onClick={onProfile} aria-label="Edit profile" title={username.trim() ? `@${username.trim()}` : "Edit profile"}>
          @{username.trim() || "username"}
        </button>
        <button disabled={readOnly} type="button" className="sq-rank-card__ribbon" onClick={onRank} aria-label={`Rank ${rankLabel}`}>
          {rankLabel}
        </button>
        <button disabled={readOnly} type="button" className="sq-rank-card__rating" onClick={onRank} aria-label={`Explore ranks, ${ovr} OVR`}>
          <span className={`sq-rank-card__number${ovr >= 100 ? " sq-rank-card__number--three" : ""}`} data-score={ovr}>{ovr}</span>
          <span className="sq-rank-card__ovr-label">OVR</span>
        </button>
      </div>
    </section>
  );
}

function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") : "•";
}
