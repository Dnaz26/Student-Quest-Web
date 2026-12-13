import { QuestyPose } from "./QuestyPose";
import { RankUpCelebration } from "./ScoreCelebration";
import { scoreGain } from "@/lib/scoreCelebration";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { PlayerCard } from "./PlayerCard";
import { nextTier, RANK_TIERS, tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { gradeName } from "@/lib/scoring";
import type { Profile } from "@/onboarding/types";
import "./rank-gallery.css";

const label = (name: string) => name === "Masters" ? "Diamond" : name;
const noop = () => {};

export function RankGallery({ profile, ovr, onClose, onImprove }: {
  profile: Profile; ovr: number; onClose: () => void; onImprove: () => void;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = tierFor(ovr);
  const next = nextTier(current);
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ") || profile.name;
  const progress = next ? Math.min(100, Math.max(0, (ovr - current.min) / (next.min - current.min) * 100)) : 100;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);

  return (
    <dialog ref={dialog} className="rank-gallery" aria-labelledby="rank-gallery-title" onCancel={onClose}>
      <div className="rank-gallery__inner">
        <header className="rank-gallery__header">
          <div>
            <p className="rank-gallery__eyebrow"><Sparkles size={15} /> YOUR NEXT CHAPTER</p>
            <h1 id="rank-gallery-title">Future <span>You.</span></h1>
            <p className="rank-gallery__intro">Same you. New heights. See yourself in every rank.</p>
          </div>
          <button className="rank-gallery__close" type="button" onClick={onClose} aria-label="Close rank gallery"><X size={22} /></button>
        </header>

        <section className="rank-gallery__journey" aria-label="Your current rank progress">
          <div className="rank-gallery__now"><span>YOU ARE HERE</span><strong>{ovr} <small>OVR</small></strong><b>{label(current.name)}</b></div>
          <div className="rank-gallery__progress">
            <div><strong>{next ? `${next.min - ovr} OVR to ${label(next.name)}` : "Diamond unlocked. Keep your momentum."}</strong><span>{next ? `${next.min} OVR unlocks it` : "The highest rank"}</span></div>
            <div className="rank-gallery__track" role="progressbar" aria-label={next ? `Progress toward ${label(next.name)}` : "Highest rank reached"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><i style={{ width: `${progress}%` }} /></div>
          </div>
          <button type="button" className="rank-gallery__cta" onClick={onImprove}>Build your profile <ArrowRight size={17} /></button>
        </section>

        <section className="questy-lineup" aria-label="Questy rank outfits">
          {RANK_TIERS.map(tier => (
            <article key={tier.name} aria-current={tier.name === current.name || undefined}
              style={{ "--finish": playerCardFinishFor(tier.min).light } as CSSProperties}>
              <QuestyPose pose={tier.name} />
              <strong>{label(tier.name)}</strong>
              <small>{tier.name === current.name ? "You are here" : tier.min + " OVR"}</small>
            </article>
          ))}
        </section>

        <div className="rank-gallery__cards" aria-label="All five rank designs">
          {RANK_TIERS.map((tier) => {
            const isCurrent = tier.name === current.name;
            const future = tier.min > ovr;
            const previewScore = isCurrent ? ovr : tier.min;
            const finish = playerCardFinishFor(tier.min);
            return <article key={tier.name} className={`rank-gallery__item${isCurrent ? " rank-gallery__item--current" : ""}`} style={{ "--tier-glow": finish.glow, "--tier-light": finish.light } as CSSProperties} aria-label={`${label(tier.name)} ${isCurrent ? "current rank" : "design preview"}`}>
              <div className="rank-gallery__card-label">{isCurrent ? <><span className="rank-gallery__dot" /> You now</> : future ? <><Sparkles size={13} /> Future you</> : <><Check size={14} /> Milestone passed</>}</div>
              <PlayerCard name={name} username={profile.username} photo={profile.photo} photoFrame={profile.photoFrame} year={gradeName(profile.grade)} ovr={previewScore} onPhoto={noop} onProfile={noop} onRank={noop} onYear={noop} readOnly />
              <div className="rank-gallery__caption"><h2>{label(tier.name)}</h2><span>{tier.min}–{tier.max} OVR</span></div>
              {tier.min > 0 && <button type="button" className="rank-gallery__preview" onClick={() => setPreview(tier.min)} aria-label={`Preview ${label(tier.name)} rank-up animation`}><Sparkles size={14}/>Preview celebration</button>}
              <p className="rank-gallery__note">{isCurrent ? "Your actual score" : future ? `Unlock at ${tier.min} OVR` : "Rank design preview"}</p>
            </article>;
          })}
        </div>
        <footer className="rank-gallery__footer"><span>YOUR PHOTO. YOUR HANDLE. YOUR POSSIBILITIES.</span><p>Only “You now” shows your current score. Other cards preview each rank’s starting OVR. Exploring designs never changes your score.</p></footer>
      </div>
      {preview !== null && <RankUpCelebration gain={scoreGain(preview - 1, preview)!} preview onClose={() => setPreview(null)}/>}
    </dialog>
  );
}
