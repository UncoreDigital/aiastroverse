/**
 * Mathematically accurate SVG moon phase disc (Northern Hemisphere orientation).
 */
export default function MoonVisual({
  illumination = 0.5,
  waxing = true,
  size = 128,
  label,
}) {
  const f = Math.max(0, Math.min(1, Number(illumination) || 0));
  const r = 44;
  const rx = Math.abs(1 - 2 * f) * r;

  let litPath = '';
  if (f >= 0.985) {
    litPath = '';
  } else if (f > 0.015) {
    if (waxing) {
      const sweepInner = f > 0.5 ? 1 : 0;
      litPath = `M 50 ${50 - r} A ${r} ${r} 0 0 1 50 ${50 + r} A ${rx.toFixed(
        2
      )} ${r} 0 0 ${sweepInner} 50 ${50 - r} Z`;
    } else {
      const sweepInner = f > 0.5 ? 0 : 1;
      litPath = `M 50 ${50 - r} A ${r} ${r} 0 0 0 50 ${50 + r} A ${rx.toFixed(
        2
      )} ${r} 0 0 ${sweepInner} 50 ${50 - r} Z`;
    }
  }

  return (
    <svg
      className="moon-visual"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={label || `Moon phase ${Math.round(f * 100)}% illuminated`}
    >
      <defs>
        <radialGradient id="moonLitGrad" cx="42%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#fdf6df" />
          <stop offset="68%" stopColor="#e5d7b5" />
          <stop offset="100%" stopColor="#b7adc8" />
        </radialGradient>
        <radialGradient id="moonDarkGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#141c38" />
          <stop offset="100%" stopColor="#090d1e" />
        </radialGradient>
      </defs>

      <circle
        cx="50"
        cy="50"
        r={r}
        fill="url(#moonDarkGrad)"
        stroke="rgba(223, 192, 122, 0.28)"
        strokeWidth="1.2"
      />

      {f >= 0.985 && <circle cx="50" cy="50" r={r - 0.5} fill="url(#moonLitGrad)" />}
      {litPath && <path d={litPath} fill="url(#moonLitGrad)" />}

      {/* Subtle lunar maria texture accents */}
      {f > 0.2 && (
        <g opacity={Math.min(0.16, f * 0.16)} fill="#667091">
          <circle cx="38" cy="40" r="8" />
          <circle cx="57" cy="58" r="10" />
          <circle cx="62" cy="34" r="5" />
        </g>
      )}
    </svg>
  );
}
