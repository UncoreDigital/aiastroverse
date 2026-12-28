import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';

export default function LoadingState() {
  return (
    <section
      className="zodiac-section"
      id="zodiac-readings"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading daily horoscopes"
    >
      <div className="container">
        <div className="loading-banner">
          <span className="celestial-spinner" aria-hidden="true">
            <span className="spinner-ring" />
            <span className="spinner-core">✦</span>
          </span>
          <div>
            <p className="loading-title">Consulting the constellations…</p>
            <p className="loading-subtitle">
              Fetching today&rsquo;s readings for all 12 zodiac signs.
            </p>
          </div>
        </div>

        <div className="zodiac-grid" aria-hidden="true">
          {ZODIAC_SIGNS.map((sign) => (
            <div key={sign.id} className="zodiac-card skeleton-card">
              <div className="card-header">
                <div className="card-identity">
                  <div className="skeleton skeleton-circle" />
                  <div className="card-titles">
                    <div className="skeleton skeleton-title" />
                    <div className="skeleton skeleton-dates" />
                  </div>
                </div>
                <div className="skeleton skeleton-tag" />
              </div>
              <div className="card-divider" />
              <div className="skeleton-lines">
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line skeleton-line-short" />
              </div>
              <div className="skeleton-footer">
                <div className="skeleton skeleton-chip" />
                <div className="skeleton skeleton-chip skeleton-chip-wide" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
