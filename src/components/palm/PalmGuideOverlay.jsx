/**
 * Responsive dotted palm-shaped positioning outline displayed over the live
 * camera preview, paired with a subtle 3-second auto-capture countdown indicator.
 */
export default function PalmGuideOverlay({
  countdown = null,
  progress = 0,
  isCounting = false,
}) {
  const ringRadius = 26;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <div
      className={`palm-outline-overlay${isCounting ? ' is-counting' : ''}`}
      aria-hidden={!isCounting}
    >
      <svg
        viewBox="0 0 260 320"
        fill="none"
        className="palm-outline-svg"
        aria-hidden="true"
      >
        {/* Dotted open-palm silhouette centered cleanly */}
        <path
          className="palm-outline-path"
          d="
            M86 300
            C82 268, 76 238, 66 218
            C56 198, 36 178, 30 156
            C26 141, 34 128, 47 132
            C59 136, 70 156, 80 174
            C82 146, 84 102, 86 68
            C87 50, 96 42, 106 44
            C116 46, 120 60, 118 86
            L118 118
            C120 84, 124 44, 130 28
            C135 16, 148 16, 152 30
            C156 46, 156 88, 154 118
            C160 88, 168 54, 174 42
            C180 30, 193 34, 194 48
            C195 66, 188 106, 182 134
            C192 114, 206 86, 214 78
            C224 68, 236 74, 234 90
            C230 116, 216 164, 206 194
            C196 226, 186 262, 180 300
          "
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 8"
        />
      </svg>

      {isCounting && countdown !== null && (
        <div
          className="palm-countdown-badge"
          role="status"
          aria-live="assertive"
          aria-label={`Capturing in ${countdown}`}
        >
          <svg viewBox="0 0 64 64" className="palm-countdown-ring" aria-hidden="true">
            <circle cx="32" cy="32" r={ringRadius} className="palm-ring-track" />
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              className="palm-ring-fill"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="palm-countdown-num">{countdown}</span>
        </div>
      )}

      <p className="palm-outline-instruction">
        Place your palm inside the outline
      </p>
    </div>
  );
}
