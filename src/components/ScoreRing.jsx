export default function ScoreRing({
  score,
  label,
  size = 112,
  accent = 'var(--accent-gold)',
}) {
  const strokeWidth = size >= 120 ? 7 : 6;
  const radius = (size - strokeWidth) / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="score-ring"
      style={{ width: size, height: size }}
      aria-label={`${label}: ${clamped} out of 100`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="score-ring-svg" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.09)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accent}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="score-ring-progress"
        />
      </svg>
      <div className="score-ring-center">
        <span className="score-ring-value">{clamped}</span>
        <span className="score-ring-max">/100</span>
      </div>
    </div>
  );
}
