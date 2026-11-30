/**
 * The site-wide scene behind every screen: a deep navy-to-black sky, drifting
 * light orbs, a soft beam from above, twinkling dust, a glass horizon grid and
 * a vignette. Pure CSS layers (see .bd-* in index.css), rendered once in App.
 */
export function Backdrop() {
  return (
    <div className="bd" aria-hidden="true">
      <div className="bd-sky" />
      <div className="bd-orb bd-orb-1" />
      <div className="bd-orb bd-orb-2" />
      <div className="bd-beam" />
      <div className="bd-stars" />
      <div className="bd-stars bd-stars-2" />
      <div className="bd-vignette" />
      <div className="bd-grain" />
    </div>
  );
}
