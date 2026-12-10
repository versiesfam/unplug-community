// Animated softball diamond, after the hero on the new Unplug Sports website.
// Pure SVG + CSS (see .fm-* in globals.css). Honors prefers-reduced-motion.
export default function FieldMotion({ title, caption }: { title: string; caption: string }) {
  // Diamond corners: home, first, second, third (viewBox 0 0 400 300).
  const home = [200, 262];
  const first = [282, 180];
  const second = [200, 98];
  const third = [118, 180];
  const p = (pt: number[]) => `${pt[0]} ${pt[1]}`;
  const runPath = `M${p(home)} L${p(first)} L${p(second)} L${p(third)} Z`;
  return (
    <figure className="fm" aria-label={title}>
      <svg viewBox="0 0 400 300" role="img" aria-hidden="true" className="fm-svg">
        {/* Outfield grass and fence */}
        <path d="M200 280 L20 100 A255 255 0 0 1 380 100 Z" className="fm-grass" />
        <path d="M20 100 A255 255 0 0 1 380 100" className="fm-fence" />
        {/* Infield dirt and inner grass */}
        <path d={`M${p(home)} L300 180 L200 80 L100 180 Z`} className="fm-dirt" />
        <path d={`M200 238 L262 180 L200 122 L138 180 Z`} className="fm-infield" />
        {/* Foul lines */}
        <path d="M200 262 L24 86 M200 262 L376 86" className="fm-line" />
        {/* Pitcher's circle */}
        <circle cx="200" cy="180" r="14" className="fm-dirt fm-circle" />
        {/* Runner's path drawing around the bases */}
        <path d={runPath} pathLength={1} className="fm-run" />
        {/* Bases */}
        {[first, second, third].map((b) => (
          <rect key={b.join()} x={b[0] - 6} y={b[1] - 6} width="12" height="12" transform={`rotate(45 ${b[0]} ${b[1]})`} className="fm-base" />
        ))}
        <path d="M193 258 h14 v6 l-7 6 l-7 -6 z" className="fm-base" />
        {/* Runner dot following the path */}
        <circle r="6" className="fm-runner">
          <animateMotion dur="6s" repeatCount="indefinite" path={runPath} />
        </circle>
        {/* Pitch: ball travels from the circle to home plate */}
        <circle cx="200" cy="180" r="4" className="fm-ball" />
      </svg>
      <figcaption className="fm-cap">
        <span className="display">{title}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
