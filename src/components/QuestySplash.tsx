import { useEffect, useState, type CSSProperties } from "react";
import { useOnboarding } from "@/onboarding/store";
import { displayedScores } from "@/lib/scoring";
import { rankDisplayName } from "@/lib/scoreCelebration";
import { RANK_TIERS, tierFor } from "@/lib/rank";
import { QuestyPose } from "./QuestyPose";
import { CollegeLogo } from "./CollegeLogo";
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
  const schools = profile.dreamSchoolRecords.length ? profile.dreamSchoolRecords :
    profile.dreamSchools.filter(name => name && name !== "Undecided").map(name => ({ name, domain: null }));
  return <LaunchScene schools={schools} ready={ready} score={score} demo={!!demo} finish={() => setVisible(false)} />;
}

export function LaunchScene({ready,score,finish,demo=false,schools=[]}: {schools?:School[];ready:boolean;demo?:boolean;score:number;finish:()=>void}) {
  const tier = tierFor(score);
  return <div className="questy-splash" aria-hidden={!demo} data-demo={demo} data-ready={ready}
    style={{"--launch-color":tier.color} as CSSProperties}
    onAnimationEnd={event => { if (!demo && event.target === event.currentTarget) finish(); }}>
    <div className="questy-splash-halo" />
    {ready && <>
      <div className="launch-stage">
      <DreamCrown schools={schools} />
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

type School = { name: string; domain: string | null };
const featured = [
  {name:"Stanford University", domain:"stanford.edu", color:"#b51435", match:/^Stanford\b/i},
  {name:"Princeton University", domain:"princeton.edu", color:"#ffffff", match:/^Princeton\b/i, logo:"/welcome/princeton.svg"},
  {name:"University of Florida", domain:"ufl.edu", color:"#003da5", match:/^(University of Florida|UF|Florida)$/i, logo:"/welcome/florida-logo.png"},
  {name:"University of North Carolina at Chapel Hill", domain:"unc.edu", color:"#10294b", match:/^(UNC|UNC[- ]Chapel Hill|University of North Carolina(?: at Chapel Hill)?)$/i},
  {name:"Duke University", domain:"duke.edu", color:"#1034a9", match:/^Duke\b/i},
];
const knownSchools = [
  ...featured,
  {name:"University of Miami", domain:"miami.edu", color:"#063c39", match:/^(University of Miami|U ?Miami)$/i},
  {name:"UCLA", domain:"ucla.edu", color:"#1358c8", match:/^(UCLA|University of California[ ,–-]+Los Angeles)$/i},
  {name:"University of Michigan", domain:"umich.edu", color:"#092662", match:/^University of Michigan( *[-–] *Ann Arbor)?$/i},
];

function DreamCrown({schools}: {schools:School[]}) {
  const badges = new Map<string,School>();
  for (const saved of schools) {
    // Substitute only in the splash, leaving the student's saved list intact.
    const school = saved.domain === "harvard.edu" || saved.domain === "usc.edu" || /^(Harvard\b|USC$|University of Southern California$)/i.test(saved.name)
      ? featured[3] : saved;
    const local = knownSchools.find(item => item.domain === school.domain || item.match.test(school.name));
    const key = local?.domain ?? (school.domain || school.name);
    if (!badges.has(key)) badges.set(key, local ?? school);
    if (badges.size === 5) break;
  }
  // Reserve the center for Florida when a featured slot is available.
  const extras = featured.filter(item => !badges.has(item.domain));
  const crown = [...badges.values()];
  if (crown.length < 5 && !badges.has("ufl.edu")) {
    crown.push(...extras.filter(item => item.domain !== "ufl.edu").slice(0, 4 - crown.length));
    crown.splice(2, 0, featured[2]);
  } else {
    crown.push(...extras.slice(0, 5 - crown.length));
  }
  // Keep featured badges in their design order without moving other saved schools.
  const slots = new Map(featured.map((school, index) => [school.domain, index]));
  const ordered = crown.filter(item => slots.has(item.domain ?? ""))
    .sort((a, b) => slots.get(a.domain!)! - slots.get(b.domain!)!);
  let next = 0;
  const lineup = crown.map(item => slots.has(item.domain ?? "") ? ordered[next++] : item);
  return <div className="dream-crown">
    <svg viewBox="0 0 500 160" aria-hidden="true">
      <path d="M50 143 Q250 -42 450 143" fill="none" stroke="#97baff" strokeWidth="1.4"/>
      <path className="crown-light" d="M50 143 Q250 -42 450 143" pathLength="100" fill="none" stroke="white" strokeWidth="3"/>
    </svg>
    {lineup.map(({name,domain},i) => {
      const local = knownSchools.find(item => item.domain === domain);
      const initials = name.split(/[^A-Za-z0-9]+/).filter(word => /^[A-Z]/.test(word)).map(word => word[0]).join("").slice(0,4);
      return <div className="dream-medal" data-school={domain} key={name} title={name} onLoadCapture={e => (e.target as HTMLImageElement).classList.add("loaded")}
        style={{"--metal":local?.color ?? "#23467d", "--rise": [98,25,0,25,98][i]+"%"} as CSSProperties}>
        {local ? <img alt={name} src={local.logo ?? `/questy/schools/${local.domain.split(".")[0]}.png`}/> :
          <><b>{initials || name.slice(0,2)}</b><CollegeLogo domain={domain} large /></>}
      </div>;
    })}
  </div>;
}
