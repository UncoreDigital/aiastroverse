import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';
import PalmHeroVisual from '../components/palm/PalmHeroVisual.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import { getMoonPhaseDetails } from '../utils/moonCalculations.js';
import { getDailyTarotCard } from '../utils/tarotSelection.js';

function getFirstName(name) {
  if (!name) return '';
  const part = String(name).trim().split(/\s+/)[0] || '';
  if (part.includes('@')) return '';
  return part;
}

const QUICK_ACCESS = [
  { to: '/vedic', label: 'Vedic Kundli', sub: 'D1 · D9 · Dasha · Gochar', icon: 'ॐ' },
  { to: '/horoscope', label: 'Daily Horoscope', sub: 'Western · 12 signs', icon: '✦' },
  { to: '/compatibility', label: 'Compatibility', sub: 'Western · 78 pairings', icon: '∞' },
  { to: '/cosmic-calendar', label: 'Cosmic Calendar', sub: 'Transits & retrogrades', icon: '◷' },
];

export default function HomePage() {
  const { displayName } = useAuth();
  const { now, localDateDisplay, localDateKey, activeChart } = useCosmic();
  const { savedHoroscopes, tarotHistory, compatibilityReports, palmReadings } =
    useUserData();

  const moonToday = useMemo(() => getMoonPhaseDetails(now), [now]);
  const tarotToday = useMemo(() => getDailyTarotCard(now), [now]);
  const firstName = getFirstName(displayName);
  const totalSaved =
    savedHoroscopes.length +
    tarotHistory.length +
    compatibilityReports.length +
    palmReadings.length;

  return (
    <div className="app-dashboard container">
      <PageMeta
        title="The Cosmic Daily — Home"
        description="Your personal Palm Reader and daily astrology dashboard."
        path="/"
      />

      {/* Compact App Greeting */}
      <div className="dash-greeting">
        <div>
          <h1 className="dash-title">
            {firstName ? `Welcome, ${firstName}` : 'Welcome'}
          </h1>
          <p className="dash-date">
            <time dateTime={localDateKey || undefined}>{localDateDisplay}</time>
            {' · IST'}
          </p>
        </div>
        <Link to="/my-cosmic-space" className="dash-saved-pill">
          {totalSaved > 0 ? `${totalSaved} saved` : 'My Space'}
        </Link>
      </div>

      {/* Primary Feature: Palm Reader Spotlight */}
      <section className="dash-palm-card" aria-labelledby="palm-spotlight-heading">
        <div className="dash-palm-copy">
          <span className="dash-badge">Featured · On-Device</span>
          <h2 id="palm-spotlight-heading" className="dash-palm-title">
            Your hands tell a story.
          </h2>
          <p className="dash-palm-desc">
            Snap or upload a palm photo for private, traditional palmistry reflection.
          </p>
          <Link to="/palm-reading" className="primary-cosmic-btn dash-palm-cta">
            Explore Your Palm Reading
          </Link>
        </div>
        <div className="dash-palm-art" aria-hidden="true">
          <PalmHeroVisual />
        </div>
      </section>

      {/* Today at a Glance */}
      <section className="dash-section" aria-label="Today's highlights">
        <div className="dash-today-grid">
          <Link to="/moon" className="dash-today-tile">
            <MoonVisual
              illumination={moonToday.illumination}
              waxing={moonToday.waxing}
              size={44}
            />
            <div className="dash-tile-copy">
              <span className="dash-tile-label">Moon Phase</span>
              <strong>{moonToday.phaseName}</strong>
              <small>{moonToday.illuminationPercent.toFixed(0)}% lit</small>
            </div>
          </Link>

          <Link to="/tarot" className="dash-today-tile">
            <span className="dash-tile-glyph" aria-hidden="true">✦</span>
            <div className="dash-tile-copy">
              <span className="dash-tile-label">Daily Tarot</span>
              <strong>{tarotToday.card.name}</strong>
              <small>{tarotToday.card.keywords.slice(0, 2).join(' · ')}</small>
            </div>
          </Link>
        </div>
      </section>

      {/* Quick Access Tools */}
      <section className="dash-section" aria-labelledby="dash-tools-heading">
        <div className="dash-section-head">
          <h2 id="dash-tools-heading" className="dash-section-title">
            Quick Access
          </h2>
          <Link to="/explore" className="dash-see-all">
            See all ›
          </Link>
        </div>

        <div className="dash-quick-grid">
          {QUICK_ACCESS.map((item) => (
            <Link key={item.to} to={item.to} className="dash-quick-tile">
              <span className="dash-quick-icon" aria-hidden="true">
                {item.icon}
              </span>
              <strong>{item.label}</strong>
              <small>{item.sub}</small>
            </Link>
          ))}
        </div>
      </section>

      {/* Personal & Upcoming Strip */}
      <section className="dash-section" aria-label="Personal and upcoming features">
        <div className="dash-list-card">
          <Link to="/vedic" className="dash-list-row">
            <span className="dash-list-icon" aria-hidden="true">ॐ</span>
            <div className="dash-list-body">
              <strong>Vedic Astrology (Jyotish)</strong>
              <small>Primary sidereal system · Lahiri D1, D9, Vimshottari Dasha &amp; Gochar</small>
            </div>
            <span className="companion-arrow" aria-hidden="true">›</span>
          </Link>

          <Link to="/birth-chart" className="dash-list-row">
            <span className="dash-list-icon" aria-hidden="true">☉</span>
            <div className="dash-list-body">
              <strong>Western Cosmic Profile (Optional)</strong>
              <small>
                {activeChart
                  ? `${activeChart.bigThree.sun.signName} tropical chart active`
                  : 'Separate Western natal chart & daily transits'}
              </small>
            </div>
            <span className="companion-arrow" aria-hidden="true">›</span>
          </Link>

          <Link to="/my-cosmic-space" className="dash-list-row">
            <span className="dash-list-icon" aria-hidden="true">◇</span>
            <div className="dash-list-body">
              <strong>My Space &amp; Saved Readings</strong>
              <small>Profile, horoscopes, tarot &amp; palm archive</small>
            </div>
            <span className="companion-arrow" aria-hidden="true">›</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
