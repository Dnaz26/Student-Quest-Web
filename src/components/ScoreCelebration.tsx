import { QuestyPose } from "./QuestyPose";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { nextTier, tierFor } from "@/lib/rank";
import { playerCardFinishFor } from "@/lib/playerCardFinish";
import { rankDisplayName, SCORE_CELEBRATION_EVENT, scoreGain, type ScoreGain } from "@/lib/scoreCelebration";
import "./score-celebration.css";

export function useScoreCelebration() {
  const [gain, setGain] = useState<(ScoreGain & { id: number }) | null>(null);
  const sequence = useRef(0);
  useEffect(() => {
    function receive(event: Event) {
      const detail = (event as CustomEvent<ScoreGain>).detail;
      if (!detail) return;
      const valid = scoreGain(detail.from, detail.to);
      if (valid) setGain({ ...valid, id: ++sequence.current });
    }
    window.addEventListener(SCORE_CELEBRATION_EVENT, receive);
    return () => window.removeEventListener(SCORE_CELEBRATION_EVENT, receive);
  }, []);
  useEffect(() => {
    if (!gain || gain.promoted) return;
    const timer = window.setTimeout(() => setGain(null), 4200);
    return () => window.clearTimeout(timer);
  }, [gain]);
  return { gain, dismiss: () => setGain(null) };
}

function useCountUp(value: number, gain: ScoreGain | null) {
  const [count, setCount] = useState(value);
  useEffect(() => {
    if (!gain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setCount(value); return; }
    let frame = 0;
    const start = performance.now();
    setCount(gain.from);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1100);
      setCount(Math.round(gain.from + gain.delta * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, gain]);
  return count;
}

export function SidebarScore({ score, gain, onOpen }: { score: number; gain: ScoreGain | null; onOpen: () => void }) {
  const count = useCountUp(score, gain);
  const tier = tierFor(score);
  const next = nextTier(tier);
  const progress = next ? Math.min(100, ((score - tier.min) / (next.min - tier.min)) * 100) : 100;
  return <button type="button" onClick={onOpen} className={`side-card sq-sidebar-score ${gain ? "sq-sidebar-score--gain" : ""}`} aria-label={`${score} OVR, ${rankDisplayName(score)}. Explore ranks`}>
    <QuestyPose pose={tier.name} className="sq-side-questy" />
    <span className="sq-tier-name">{rankDisplayName(score)}</span>
    <span className="sq-sidebar-score__value"><strong aria-hidden="true">{count} <small>OVR</small></strong>{gain ? <b className="sq-score-plus">+{gain.delta} <Check size={13}/></b> : null}</span>
    <span className="sq-sidebar-score__track"><i style={{ width: `${progress}%` }}/></span>
    <span className="sq-sidebar-score__caption">{gain ? "Your progress, reflected." : next ? `${next.min - score} OVR to ${rankDisplayName(next.min)}` : "Top rank unlocked"}</span>
  </button>;
}

export function RankEmblem({ score }: { score: number }) {
  const id = useId().replace(/:/g, "");
  const tier = tierFor(score);
  const finish = playerCardFinishFor(score);
  const diamond = tier.name === "Masters";
  const platinum = tier.name === "Platinum";
  const stars = tier.name === "Bronze" ? 1 : tier.name === "Silver" ? 2 : 3;
  return <svg className="sq-rank-emblem" viewBox="0 0 280 280" role="img" aria-label={`${rankDisplayName(score)} rank badge`}>
    <defs><linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={finish.light}/><stop offset=".35" stopColor={finish.base}/><stop offset=".55" stopColor={finish.light}/><stop offset="1" stopColor={finish.dark}/></linearGradient><linearGradient id={`${id}-face`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={finish.base}/><stop offset="1" stopColor={finish.dark}/></linearGradient></defs>
    <g fill={`url(#${id}-metal)`}>{[0,1,2,3,4].map(i=><g key={i}><ellipse cx={42+i*2} cy={110+i*21} rx="8" ry="18" transform={`rotate(${-35-i*6} ${42+i*2} ${110+i*21})`}/><ellipse cx={238-i*2} cy={110+i*21} rx="8" ry="18" transform={`rotate(${35+i*6} ${238-i*2} ${110+i*21})`}/></g>)}</g>
    <path d="M140 22 224 59 214 167Q202 211 140 246Q78 211 66 167L56 59Z" fill={`url(#${id}-metal)`} stroke={finish.light} strokeWidth="3"/>
    <path d="M140 38 208 69 198 163Q189 198 140 227Q91 198 82 163L72 69Z" fill={`url(#${id}-face)`} stroke={finish.dark} strokeWidth="2"/>
    {diamond ? <g stroke={finish.light} strokeWidth="3" fill="#b4eaff"><path d="m98 96 20-25h44l20 25-42 58Z"/><path d="m98 96 84 0M118 71l-3 25 25 58 25-58-3-25M115 96l25-25 25 25" fill="none" stroke="#526acb"/></g> : <g fill={finish.light}><path d="m140 74 46 23v10H94V97Z"/><path d="M99 148h82v10H99zM94 163h92v9H94zM105 113h11v30h-11zM135 113h11v30h-11zM165 113h11v30h-11z"/>{platinum && <path d="m110 65-7-20 20 8 17-23 17 23 20-8-7 20Z"/>}</g>}
    <path d="M69 179h142l12 35H57Z" fill={`url(#${id}-metal)`} stroke={finish.light}/>
    <text x="140" y="202" textAnchor="middle" fill={finish.ink} fontSize="20" fontWeight="850" fontFamily="system-ui,sans-serif">{rankDisplayName(score)}</text>
    {!diamond && Array.from({length:stars},(_,i)=><path key={i} transform={`translate(${140+(i-(stars-1)/2)*19} 229) scale(.48)`} d="m0-10 3 7 8 0-6 5 2 8-7-5-7 5 2-8-6-5h8Z" fill={finish.light}/>)}
  </svg>;
}

export function RankUpCelebration({ gain, onClose, preview = false }: { gain: ScoreGain; onClose: () => void; preview?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const finish = playerCardFinishFor(gain.to);
  const count = useCountUp(gain.to, gain);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    close.current?.focus();
    return () => { dialog?.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={ref} className="sq-rank-up" onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }} onClick={event => { if(event.target === event.currentTarget) onClose(); }} aria-labelledby="sq-rank-up-title" aria-describedby="sq-rank-up-description" style={{"--celebrate-color":finish.base,"--celebrate-light":finish.light,"--celebrate-glow":finish.glow} as CSSProperties}>
    <div className="sq-rank-up__body">
      <button className="sq-rank-up__close" type="button" onClick={onClose} aria-label="Close rank celebration"><X size={21}/></button>
      <div className="sq-confetti" aria-hidden="true">{Array.from({length:30},(_,i)=><i key={i} style={{"--x":`${(i*37)%100}%`,"--delay":`${(i%7)*.055}s`,"--turn":`${i*47}deg`,"--drift":`${(i%2 ? 1:-1)*(20+i*3)}px`,background:i%3===0?"#318dff":i%3===1?finish.base:finish.light} as CSSProperties}/>)}</div>
      <p className="sq-rank-up__eyebrow">{preview ? "Animation preview · Sample scores" : "A new chapter unlocked"}</p>
      <h2 id="sq-rank-up-title">Rank up!</h2>
      <div className="sq-rank-up__stage"><div className="sq-rank-up__halo"/><RankEmblem score={gain.to}/><span className="sq-rank-up__orbit"/></div>
      <h3>{rankDisplayName(gain.to)} unlocked</h3>
      <p id="sq-rank-up-description">{rankDisplayName(gain.from)} <ArrowRight size={15}/> {rankDisplayName(gain.to)}<br/>{preview ? "Your actual rank and OVR stay unchanged." : "Your hard work is adding up."}</p>
      <div className="sq-rank-up__score"><span>{gain.from}</span><ArrowRight size={20}/><strong aria-hidden="true">{count}</strong><b>+{gain.delta} OVR</b><span className="sr-only">{gain.to} OVR</span></div>
      <button ref={close} type="button" className="sq-rank-up__continue" onClick={onClose}>{preview ? "Back to ranks" : "Let’s keep going"} <ArrowRight size={18}/></button>
    </div>
  </dialog>;
}

export function MobileScoreGain({ gain }: { gain: ScoreGain }) {
  return <div className="sq-mobile-score-gain" role="status"><Check size={18}/><strong>+{gain.delta} OVR</strong><span>{gain.to} · {rankDisplayName(gain.to)}</span></div>;
}
