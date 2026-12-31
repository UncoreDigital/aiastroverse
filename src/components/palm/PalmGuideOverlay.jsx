/**
 * Responsive, anatomically proportioned dotted palm outline displayed over the
 * live camera preview, paired with a subtle 3-second auto-capture countdown indicator.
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
        viewBox="0 0 360 440"
        fill="none"
        className="palm-outline-svg"
        aria-hidden="true"
      >
        {/* Anatomically proportioned open palm silhouette (natural 5-finger lengths, thumb angle, wrist taper) */}
        <path
          className="palm-outline-path"
          d="
            M 124 412
            C 120 374, 114 344, 102 318
            C 90 290, 62 258, 48 228
            C 38 206, 44 188, 60 186
            C 76 184, 88 202, 102 224
            C 110 236, 114 242, 116 234
            C 118 200, 118 152, 120 112
            C 122 72, 125 46, 134 38
            C 145 30, 158 38, 160 56
            C 162 82, 160 124, 160 156
            C 160 164, 164 164, 166 154
            C 169 114, 172 64, 178 36
            C 183 14, 204 14, 209 36
            C 214 66, 211 116, 210 156
            C 210 164, 215 164, 217 154
            C 222 118, 228 76, 236 56
            C 242 40, 260 44, 262 64
            C 264 88, 256 134, 252 170
            C 251 178, 255 180, 259 172
            C 269 148, 280 118, 290 104
            C 300 92, 316 98, 313 116
            C 309 146, 294 194, 286 230
            C 280 262, 280 296, 272 332
            C 264 364, 250 386, 246 412
          "
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="7 9"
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
