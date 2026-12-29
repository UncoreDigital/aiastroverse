import { Link } from 'react-router-dom';
import ZodiacGlyph from '../ZodiacGlyph.jsx';

export default function WelcomeSection({
  displayName,
  email,
  savedSunSign,
  counts,
  isPersistenceConfigured,
}) {
  return (
    <section className="space-welcome-card" aria-labelledby="cosmic-space-heading">
      <div className="space-welcome-top">
        <div className="space-welcome-copy">
          <div className="hero-ornament auth-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✦</span>
            <span className="ornament-line" />
          </div>
          <p className="page-eyebrow">My Cosmic Space</p>
          <h1 id="cosmic-space-heading" className="page-title space-title">
            Welcome back{displayName ? `, ${displayName}` : ''}
          </h1>
          <p className="space-welcome-email">{email}</p>
          <p className="space-welcome-message">
            Your quiet personal archive for birth details, saved daily
            horoscopes, tarot draws, and compatibility reflections.
          </p>
        </div>

        {savedSunSign?.sign && (
          <div className="space-sign-badge">
            <div className="glyph-medallion glyph-medallion-lg">
              <ZodiacGlyph
                id={savedSunSign.sign.signId}
                name={savedSunSign.sign.signName}
                className="zodiac-glyph"
              />
            </div>
            <span className="space-sign-label">Sun Sign</span>
            <strong>{savedSunSign.sign.signName}</strong>
            <span className="space-sign-source">
              {savedSunSign.fromAccount ? 'From saved profile' : 'From local browser'}
            </span>
          </div>
        )}
      </div>

      {!isPersistenceConfigured && (
        <div className="space-notice-banner" role="status">
          <strong>Database connection pending:</strong> Supabase credentials are
          not configured in this environment, so cloud saving and retrieval are
          currently disabled. Your existing local birth chart remains safe in
          your browser.
        </div>
      )}

      <div className="space-stats-row space-stats-four">
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.horoscopes}</span>
          <span className="space-stat-label">Saved Horoscopes</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.tarot}</span>
          <span className="space-stat-label">Tarot Readings</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.compatibility}</span>
          <span className="space-stat-label">Compatibility Reports</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.palm ?? 0}</span>
          <span className="space-stat-label">Palm Readings</span>
        </div>
      </div>

      <div className="space-shortcuts" aria-label="Quick astrology shortcuts">
        <Link to="/horoscope" className="secondary-cosmic-btn">
          Daily Horoscope
        </Link>
        <Link to="/birth-chart" className="secondary-cosmic-btn">
          My Birth Chart
        </Link>
        <Link to="/palm-reading" className="secondary-cosmic-btn">
          Palm Reading
        </Link>
        <Link to="/tarot" className="secondary-cosmic-btn">
          Tarot Draw
        </Link>
        <Link to="/compatibility" className="secondary-cosmic-btn">
          Compatibility
        </Link>
        <Link to="/moon" className="secondary-cosmic-btn">
          Moon Calendar
        </Link>
      </div>
    </section>
  );
}
