/**
 * Traditional North Indian Diamond Kundli Chart (SVG).
 *
 * House 1 (Lagna) sits always at the top-center diamond; Rashis rotate counter-clockwise
 * through Houses 2..12. Shows Rashi number (1..12) and Sanskrit Graha abbreviations
 * (`Su, Mo, Ma, Me, Ju, Ve, Sa, Ra, Ke`) with `℞` for retrograde motion.
 */

const HOUSE_COORDS = [
  // [rashiNumX, rashiNumY, planetsX, planetsY]
  [180, 128, 180, 82],   // H1 (top center diamond)
  [90, 56, 90, 34],      // H2 (top-left upper triangle)
  [54, 92, 34, 92],      // H3 (top-left lower triangle)
  [126, 180, 82, 180],   // H4 (left center diamond)
  [54, 268, 34, 268],    // H5 (bottom-left upper triangle)
  [90, 304, 90, 326],    // H6 (bottom-left lower triangle)
  [180, 232, 180, 278],  // H7 (bottom center diamond)
  [270, 304, 270, 326],  // H8 (bottom-right lower triangle)
  [306, 268, 326, 268],  // H9 (bottom-right upper triangle)
  [234, 180, 278, 180],  // H10 (right center diamond)
  [306, 92, 326, 92],    // H11 (top-right lower triangle)
  [270, 56, 270, 34],    // H12 (top-right upper triangle)
];

function formatOccupantList(occupants = []) {
  return occupants.map((g) => `${g.abbr}${g.retrograde && g.id !== 'rahu' && g.id !== 'ketu' ? '℞' : ''}`);
}

export default function VedicChartSvg({ bhavas, title = 'D1 Rashi Chart', lagnaLabel = '' }) {
  if (!Array.isArray(bhavas) || bhavas.length !== 12) {
    return null;
  }

  return (
    <figure className="vedic-chart-figure">
      <svg
        viewBox="0 0 360 360"
        className="vedic-diamond-svg"
        role="img"
        aria-label={`${title}${lagnaLabel ? ` with ${lagnaLabel} Lagna` : ''}`}
      >
        <rect x="6" y="6" width="348" height="348" rx="10" fill="rgba(9,14,32,0.88)" stroke="rgba(223,192,122,0.55)" strokeWidth="1.6" />
        {/* Diagonals */}
        <line x1="6" y1="6" x2="354" y2="354" stroke="rgba(223,192,122,0.34)" strokeWidth="1.1" />
        <line x1="354" y1="6" x2="6" y2="354" stroke="rgba(223,192,122,0.34)" strokeWidth="1.1" />
        {/* Inner diamond */}
        <polygon points="180,6 354,180 180,354 6,180" fill="none" stroke="rgba(223,192,122,0.52)" strokeWidth="1.3" />

        {bhavas.map((bhava, idx) => {
          const [rx, ry, px, py] = HOUSE_COORDS[idx];
          const tokens = formatOccupantList(bhava.occupants);
          const line1 = tokens.slice(0, 3).join(' ');
          const line2 = tokens.slice(3, 6).join(' ');
          const line3 = tokens.slice(6).join(' ');

          return (
            <g key={bhava.house}>
              {/* Rashi number (1 = Mesha .. 12 = Meena) */}
              <text
                x={rx}
                y={ry}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="rgba(183,169,230,0.9)"
                fontSize="11"
                fontWeight="600"
              >
                {bhava.rashiIndex + 1}
              </text>
              {/* Graha abbreviations */}
              {tokens.length > 0 && (
                <text
                  x={px}
                  y={line2 ? py - 6 : py}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#f0dfa8"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  <tspan x={px} dy="0">{line1}</tspan>
                  {line2 && <tspan x={px} dy="13">{line2}</tspan>}
                  {line3 && <tspan x={px} dy="13">{line3}</tspan>}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="vedic-chart-caption">
        <strong>{title}</strong>
        {lagnaLabel ? ` · ${lagnaLabel} Lagna` : ''} · North Indian layout (numbers = Rashi 1–12)
      </figcaption>
    </figure>
  );
}
