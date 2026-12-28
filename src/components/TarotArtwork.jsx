/**
 * Original celestial & sacred-geometry SVG artwork for all 78 Tarot cards.
 * Uses only custom vector linework in the app's midnight navy, gold, and lavender palette.
 */
function SuitEmblem({ suit, cx, cy, scale = 1 }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      {suit === 'wands' && (
        <>
          <path d="M0 16V-14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0 -8C4 -10 7 -13 6 -17C2 -16 0 -13 0 -8Z" fill="currentColor" opacity="0.7" />
          <path d="M0 -2C-4 -4 -7 -7 -6 -10C-2 -9 0 -6 0 -2Z" fill="var(--accent-lavender)" opacity="0.7" />
          <circle cx="0" cy="-16" r="2.2" fill="var(--accent-gold-soft)" />
        </>
      )}
      {suit === 'cups' && (
        <>
          <path d="M-9 -12H9C9 -2 5 3 0 3C-5 3 -9 -2 -9 -12Z" stroke="currentColor" strokeWidth="1.6" fill="rgba(183,169,230,0.14)" />
          <path d="M0 3V13M-6 13H6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-4 -8Q0 -4 4 -8" stroke="var(--accent-lavender)" strokeWidth="1.2" fill="none" />
        </>
      )}
      {suit === 'swords' && (
        <>
          <path d="M0 -17L3 -10V6H-3V-10L0 -17Z" stroke="currentColor" strokeWidth="1.5" fill="rgba(223,192,122,0.12)" />
          <path d="M-9 6H9M0 6V15M-3 15H3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="0" cy="-2" r="1.4" fill="var(--accent-lavender)" />
        </>
      )}
      {suit === 'pentacles' && (
        <>
          <circle cx="0" cy="0" r="12" stroke="currentColor" strokeWidth="1.5" fill="rgba(223,192,122,0.08)" />
          <path
            d="M0 -9.5L2.7 -2.8L9.2 -2.8L3.9 1.2L5.8 8L0 4L-5.8 8L-3.9 1.2L-9.2 -2.8L-2.7 -2.8Z"
            stroke="var(--accent-gold-soft)"
            strokeWidth="1.2"
            fill="rgba(183,169,230,0.14)"
          />
        </>
      )}
    </g>
  );
}

function MajorMotif({ number }) {
  const ringPattern = number % 3;
  const rays = 8 + (number % 5) * 2;
  const rayLines = Array.from({ length: rays }, (_, i) => {
    const angle = (i * 2 * Math.PI) / rays;
    const x1 = 60 + Math.cos(angle) * 26;
    const y1 = 80 + Math.sin(angle) * 26;
    const x2 = 60 + Math.cos(angle) * (i % 2 === 0 ? 40 : 34);
    const y2 = 80 + Math.sin(angle) * (i % 2 === 0 ? 40 : 34);
    return (
      <line
        key={i}
        x1={x1.toFixed(1)}
        y1={y1.toFixed(1)}
        x2={x2.toFixed(1)}
        y2={y2.toFixed(1)}
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.45"
      />
    );
  });

  return (
    <g>
      {rayLines}
      <circle cx="60" cy="80" r="24" stroke="currentColor" strokeWidth="1.2" fill="rgba(183,169,230,0.08)" />
      {ringPattern === 0 && (
        <polygon points="60,50 84,80 60,110 36,80" stroke="var(--accent-lavender)" strokeWidth="1.2" fill="none" />
      )}
      {ringPattern === 1 && (
        <circle cx="60" cy="80" r="32" stroke="var(--accent-lavender)" strokeWidth="0.9" strokeDasharray="3 4" fill="none" />
      )}
      {ringPattern === 2 && (
        <>
          <path d="M60 44L88 94H32Z" stroke="var(--accent-lavender)" strokeWidth="1.1" fill="none" />
          <path d="M60 116L32 66H88Z" stroke="currentColor" strokeWidth="0.9" opacity="0.55" fill="none" />
        </>
      )}

      {/* Distinct central archetype symbol */}
      {number === 0 && (
        <g>
          <circle cx="60" cy="80" r="10" stroke="currentColor" strokeWidth="1.4" fill="none" />
          <path d="M60 62V98M42 80H78" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="60" cy="80" r="3" fill="var(--accent-lavender)" />
        </g>
      )}
      {number === 1 && (
        <g>
          <path d="M46 66C51 60 56 66 60 66C64 66 69 60 74 66C70 72 64 66 60 66C56 66 50 72 46 66Z" stroke="var(--accent-gold-soft)" strokeWidth="1.4" fill="none" />
          <path d="M60 73V100" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="60" cy="73" r="3.2" fill="var(--accent-lavender)" />
        </g>
      )}
      {number === 2 && (
        <g>
          <path d="M39 58V104M81 58V104" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M66 67A13 13 0 1 0 66 93A10 10 0 1 1 66 67Z" fill="var(--accent-gold-soft)" />
        </g>
      )}
      {number === 17 && (
        <path
          d="M60 56L64 73L81 73L67 83L72 100L60 89L48 100L53 83L39 73L56 73Z"
          fill="var(--accent-gold-soft)"
          opacity="0.88"
        />
      )}
      {number === 18 && (
        <g>
          <path d="M68 62A18 18 0 1 0 68 98A14 14 0 1 1 68 62Z" fill="var(--accent-lavender)" />
          <path d="M42 98Q60 90 78 98" stroke="currentColor" strokeWidth="1.3" fill="none" />
        </g>
      )}
      {number === 19 && (
        <g>
          <circle cx="60" cy="80" r="12" fill="var(--accent-gold)" opacity="0.85" />
          <circle cx="60" cy="80" r="17" stroke="var(--accent-gold-soft)" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        </g>
      )}
      {number === 21 && (
        <g>
          <ellipse cx="60" cy="80" rx="18" ry="24" stroke="var(--accent-gold-soft)" strokeWidth="1.6" fill="none" />
          <circle cx="60" cy="80" r="10" stroke="var(--accent-lavender)" strokeWidth="1.2" fill="rgba(183,169,230,0.2)" />
        </g>
      )}
      {![0, 1, 2, 17, 18, 19, 21].includes(number) && (
        <g>
          <path
            d="M60 62L63.5 76.5L78 80L63.5 83.5L60 98L56.5 83.5L42 80L56.5 76.5Z"
            fill="var(--accent-gold-soft)"
            opacity="0.9"
          />
          <circle cx="60" cy="80" r="4" fill="var(--bg-deep)" stroke="var(--accent-lavender)" strokeWidth="1.2" />
        </g>
      )}
    </g>
  );
}

export default function TarotArtwork({ card, compact = false }) {
  const isMajor = card.arcana === 'major';
  const courtCrown = card.number >= 11;

  return (
    <svg
      className={`tarot-artwork ${compact ? 'is-compact' : ''}`}
      viewBox="0 0 120 160"
      fill="none"
      role="img"
      aria-label={`Original celestial illustration for ${card.name}`}
    >
      <defs>
        <linearGradient id={`bg-${card.id}`} x1="0" y1="0" x2="120" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#121c3d" />
          <stop offset="55%" stopColor="#0a1026" />
          <stop offset="100%" stopColor="#171433" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="116" height="156" rx="10" fill={`url(#bg-${card.id})`} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
      <rect x="8" y="8" width="104" height="144" rx="7" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.9" />
      <path d="M22 26A38 38 0 0 1 98 26" stroke="var(--accent-lavender)" strokeOpacity="0.32" strokeWidth="0.9" />
      <path d="M22 134A38 38 0 0 0 98 134" stroke="currentColor" strokeOpacity="0.25" strokeWidth="0.9" />

      {/* Subtle corner stars */}
      <circle cx="19" cy="20" r="1.3" fill="currentColor" opacity="0.7" />
      <circle cx="101" cy="20" r="1.3" fill="currentColor" opacity="0.7" />
      <circle cx="19" cy="140" r="1.3" fill="var(--accent-lavender)" opacity="0.65" />
      <circle cx="101" cy="140" r="1.3" fill="var(--accent-lavender)" opacity="0.65" />

      {isMajor ? (
        <MajorMotif number={card.number} />
      ) : (
        <g>
          <circle cx="60" cy="80" r="34" stroke="currentColor" strokeOpacity="0.26" strokeWidth="1" />
          <circle cx="60" cy="80" r="24" stroke="var(--accent-lavender)" strokeOpacity="0.28" strokeWidth="0.9" strokeDasharray="2 4" />
          <SuitEmblem suit={card.suit} cx={60} cy={courtCrown ? 86 : 80} scale={courtCrown ? 1.25 : 1.45} />
          {courtCrown && (
            <path
              d="M46 54L51 44L60 51L69 44L74 54Z"
              stroke="var(--accent-gold-soft)"
              strokeWidth="1.4"
              fill="rgba(223,192,122,0.16)"
            />
          )}
          <text
            x="60"
            y="130"
            textAnchor="middle"
            fill="var(--accent-gold-soft)"
            fontSize="11"
            fontFamily="Cormorant Garamond, Georgia, serif"
            letterSpacing="2"
          >
            {card.numeral.toUpperCase()}
          </text>
        </g>
      )}
    </svg>
  );
}
