import { useEffect, useState, type CSSProperties } from "react";
import { useOnboarding } from "@/onboarding/store";
import { displayedScores } from "@/lib/scoring";
import { rankDisplayName } from "@/lib/scoreCelebration";
import { RANK_TIERS, tierFor } from "@/lib/rank";
import { QuestyPose } from "./QuestyPose";
import "./questy-splash.css";

export function QuestySplash() {
  const { hydrated, profile, frame } = useOnboarding();
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const preview = ["localhost","127.0.0.1"].includes(location.hostname)
    ? new URLSearchParams(location.search).get("blastoff") : null;
  const demo = RANK_TIERS.find(tier => rankDisplayName(tier.min).toLowerCase() === preview);
  const score = demo?.min ?? (hydrated && (profile.signedIn || frame.step === "app")
    ? displayedScores(profile).overall : 0);
  useEffect(() => {
    if (demo || !visible) return;
    const timer = window.setTimeout(() => setVisible(false), ready ? 3900 : 3000);
    return () => window.clearTimeout(timer);
  }, [ready, visible, demo]);

  useEffect(() => {
    if (!hydrated || !visible) return;
    let active = true;
    const artwork = new Image();
    artwork.fetchPriority = "high";
    artwork.src = "/questy/campus.png";
    artwork.decode().then(() => {
      if (active) setReady(true);
    }).catch(() => {
      if (active) setVisible(false);
    });
    return () => { active = false; };
  }, [hydrated, visible]);

  if (!visible) return null;
  return <LaunchScene ready={ready} score={score} demo={!!demo} finish={() => setVisible(false)} />;
}

export function LaunchScene({ready,score,finish,demo=false}: {ready:boolean;demo?:boolean;score:number;finish:()=>void}) {
  const tier = tierFor(score);
  return <div className="questy-splash" aria-hidden={!demo} data-demo={demo} data-ready={ready}
    style={{"--launch-color":tier.color} as CSSProperties}
    onAnimationEnd={event => { if (!demo && event.target === event.currentTarget) finish(); }}>
    <div className="questy-splash-halo" />
    {ready && <>
      <div className="launch-stage">
      <DreamCrown />
      <div className="launch-clouds" />
      <div className="launch-ring" />
      <div className="launch-speed">
        {Array.from({length: 22}, (_, i) => (
          <i key={i} style={{
            left: (i % 2 ? 1 : -1) * (32 + (i * 37) % 119) + "%",
            top: ((i * 41) % 145 - 105) + "%",
            animationDelay: (i % 6) * 33 + "ms",
          }} />
        ))}
      </div>
      <div className="launch-dust">
        {Array.from({length: 36}, (_, i) => (
          <i key={i} style={{
            "--drift": ((i % 2 ? 1 : -1) * (.23 + ((i * 17) % 31) / 43)) + "em",
            "--lift": (-.05 - ((i * 13) % 23) / 38) + "em",
            "--delay": (i % 7) * 21 + "ms",
          } as CSSProperties} />
        ))}
      </div>
      <div className="launch-message">Your dream school.<br/><span>One step closer.</span></div></div>
    </>}
    {ready && <div className="questy-splash-rocket">
      <span className="questy-splash-trail" />
      <QuestyPose pose={tier.name} className="questy-launch-pose" />
    </div>}
    {demo && <button className="launch-close" onClick={finish}>Exit preview</button>}
  </div>;
}

// The launch artwork is fixed. Only Questy's rank is personalized.
const featured = [
  {name:"Stanford University", domain:"stanford.edu", color:"#b51435", logo:"/questy/schools/stanford.png"},
  {name:"Princeton University", domain:"princeton.edu", color:"#ffffff", logo:"/welcome/princeton.svg"},
  {name:"University of Florida", domain:"ufl.edu", color:"#003da5", logo:"/welcome/florida-logo.png"},
  {name:"University of North Carolina at Chapel Hill", domain:"unc.edu", color:"#10294b", logo:"/questy/schools/unc.png"},
  {name:"Duke University", domain:"duke.edu", color:"#1034a9", logo:"/questy/schools/duke.png"},
];

function DreamCrown() {
  return <div className="dream-crown">
    <svg viewBox="0 0 500 160" aria-hidden="true">
      <path d="M50 143 Q250 -42 450 143" fill="none" stroke="#97baff" strokeWidth="1.4"/>
      <path className="crown-light" d="M50 143 Q250 -42 450 143" pathLength="100" fill="none" stroke="white" strokeWidth="3"/>
    </svg>
    {featured.map(({name, domain, logo, color}, i) => (
      <div className="dream-medal" data-school={domain} key={domain} title={name}
        style={{"--metal":color, "--rise": [98,25,0,25,98][i]+"%"} as CSSProperties}>
        <img alt={name} src={logo}/>
      </div>
    ))}
  </div>;
}
