import { useEffect, useState } from "react";
import "./questy-splash.css";

/** Root-mounted, once per document load; the app loads underneath in parallel. */
export function QuestySplash() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    // A hard deadline also reveals the app if an asset or animation stalls.
    const timer = window.setTimeout(() => setVisible(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return <div className="questy-splash" aria-hidden="true" onAnimationEnd={(event) => {
    if (event.target === event.currentTarget) setVisible(false);
  }}>
    <div className="questy-splash-halo" />
    <div className="questy-splash-rocket">
      <span className="questy-splash-trail" />
      <img src="/questy.png" alt="" onError={() => setVisible(false)} fetchPriority="high" />
    </div>
  </div>;
}
