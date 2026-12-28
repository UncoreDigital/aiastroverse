import { formatApiReadingDate } from '../utils/dateUtils.js';

export default function Hero({
  localDateDisplay,
  localDateKey,
  apiReadingDate,
}) {
  const datesDiffer = Boolean(
    apiReadingDate && localDateKey && apiReadingDate !== localDateKey
  );
  const formattedApiDate = apiReadingDate
    ? formatApiReadingDate(apiReadingDate)
    : '';

  return (
    <section className="hero" id="top" aria-labelledby="hero-heading">
      <div className="hero-constellation hero-constellation-left" aria-hidden="true">
        <svg viewBox="0 0 220 140" fill="none">
          <path
            d="M16 112 L68 78 L112 94 L162 42 L206 24"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 4"
          />
          <circle cx="16" cy="112" r="2.2" fill="currentColor" />
          <circle cx="68" cy="78" r="2.8" fill="currentColor" />
          <circle cx="112" cy="94" r="1.8" fill="currentColor" />
          <circle cx="162" cy="42" r="2.6" fill="currentColor" />
          <circle cx="206" cy="24" r="1.8" fill="currentColor" />
        </svg>
      </div>
      <div className="hero-constellation hero-constellation-right" aria-hidden="true">
        <svg viewBox="0 0 220 140" fill="none">
          <path
            d="M204 114 L148 82 L106 96 L64 46 L18 28"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="2 4"
          />
          <circle cx="204" cy="114" r="2" fill="currentColor" />
          <circle cx="148" cy="82" r="2.6" fill="currentColor" />
          <circle cx="106" cy="96" r="1.8" fill="currentColor" />
          <circle cx="64" cy="46" r="2.8" fill="currentColor" />
          <circle cx="18" cy="28" r="1.8" fill="currentColor" />
        </svg>
      </div>

      <div className="container hero-content">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>

        <p className="hero-date" aria-label={`Today's date in India: ${localDateDisplay}`}>
          <span className="date-label">India (IST)</span>
          <span className="date-separator" aria-hidden="true">
            •
          </span>
          <time dateTime={localDateKey || undefined}>{localDateDisplay}</time>
        </p>

        <h1 id="hero-heading" className="hero-title">
          Your day, written in the stars.
        </h1>

        <p className="hero-subtitle">
          Discover what the universe has in store for you.
        </p>

        {apiReadingDate && (
          <div className="hero-reading-meta" role="status" aria-live="polite">
            <span className="reading-pill">
              <span className="reading-pill-label">Horoscope reading date:</span>{' '}
              <time dateTime={apiReadingDate}>{formattedApiDate}</time>
            </span>
            {datesDiffer && (
              <p className="date-difference-note">
                Your local date in India ({localDateDisplay}) differs from the
                API&rsquo;s current reading date ({formattedApiDate}).
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
