import { useEffect } from "react";

import { PlayerCard } from "@/components/PlayerCard";
import { CollegeLogo } from "@/components/CollegeLogo";
import { useOnboarding } from "@/onboarding/store";
import "./welcome.css";

// Marketing examples never enter the student's profile or scoring state.
const examples = [
  { name: "Maya Bennet", username: "mayabennet", photo: "maya", ovr: 49 },
  { name: "Alex Larkin", username: "alexlarkin", photo: "alex", ovr: 75 },
  { name: "Mia", username: "mia126", photo: "mia", ovr: 90 },
];
const schools = [
  { name: "Harvard", domain: "harvard.edu" },
  { name: "Florida", domain: "ufl.edu" },
  { name: "Michigan", domain: "umich.edu" },
  { name: "Stanford", domain: "stanford.edu" },
  { name: "MIT", domain: "mit.edu" },
  { name: "Princeton", domain: "princeton.edu" },
];
const noop = () => {};

export function WelcomeScreen() {
  const { push, locale, setLocale } = useOnboarding();
  useEffect(() => { if (locale !== "en") setLocale("en"); }, [locale, setLocale]);
  return (
    <main className="sq-welcome">
      <header className="sq-welcome__brand"><svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M18 2 23 15 36 20 23 25 18 38 13 25 0 20 13 15ZM34 0 36 5 40 7 36 9 34 14 32 9 28 7 32 5Z" /></svg>StudentQuest</header>
      <h1>Your future starts here.</h1>
      <div className="sq-welcome__scene" aria-label="Explore your future with StudentQuest">
        <div className="sq-welcome__orbit" aria-hidden="true" />
        {schools.map((school, index) => (
          <div className={`sq-welcome__school sq-welcome__school--${index}`} key={school.name} title={school.name}>
            {school.name === "Florida" ? <img src="/welcome/florida-logo.png" alt="Florida Gators" /> : school.name === "MIT" ? <img className="sq-welcome__mit" src="/welcome/mit.png" alt="MIT" /> : school.name === "Harvard" ? <img src="/welcome/harvard.svg" alt="Harvard" /> : ["Michigan", "Stanford"].includes(school.name) ? <img src={`/welcome/${school.name.toLowerCase()}-logo.png`} alt={school.name} /> : <CollegeLogo domain={school.domain} large />}
          </div>
        ))}
        <div className="sq-welcome__cards">
          {examples.map((student) => (
            <div className="sq-welcome__card" key={student.username}>
              <PlayerCard {...student} photo={`/welcome/${student.photo}.png`} photoFrame={{ x: 0, y: 0, zoom: 1 }} year="College student" readOnly onPhoto={noop} onProfile={noop} onRank={noop} onYear={noop} />
            </div>
          ))}
        </div>
        <div className="sq-welcome__questy" aria-hidden="true"><svg className="sq-welcome__exhaust" viewBox="0 0 220 240"><defs><linearGradient id="exhaust" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".4" stopColor="#70edff"/><stop offset="1" stopColor="#1382ff" stopOpacity="0"/></linearGradient></defs><path className="sq-welcome__plume" d="M125 5 C150 100 105 160 30 190 C105 200 188 170 155 5" fill="url(#exhaust)"/><path d="M140 8 C172 120 102 183 36 191" fill="none" stroke="#c4fbff" strokeWidth="4"/><ellipse cx="90" cy="195" rx="85" ry="12" fill="none" stroke="#53d7ff" strokeWidth="3"/></svg><span className="sq-welcome__sparks">✦ · ✧ · ✦</span><img src="/questy.png" alt="" fetchPriority="high" /></div>
      </div>
      <div className="sq-welcome__actions">
        <button type="button" onClick={() => push({ step: "signup" })}>Get started</button>
        <button type="button" onClick={() => push({ step: "login" })}>Log in</button>
      </div>
      <footer className="sq-welcome__footer">
        <span>Demo profiles</span>
        <nav aria-label="Public pages"><a href="/support">Support</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
      </footer>
    </main>
  );
}
