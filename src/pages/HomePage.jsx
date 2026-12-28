import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';
import ZodiacGlyph from '../components/ZodiacGlyph.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { getMoonPhaseDetails, formatIstDateTime } from '../utils/moonCalculations.js';
import { getDailyTarotCard } from '../utils/tarotSelection.js';
import { ACADEMY_LESSONS } from '../data/siteRoutes.js';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';

export default function HomePage() {
  const { now, localDateDisplay, localDateKey, horoscopeData, activeChart, openShareModal } =
    useCosmic();

  const moonToday = useMemo(() => getMoonPhaseDetails(now), [now]);
  const tarotToday = useMemo(() => getDailyTarotCard(now), [now]);

  const previewHoroscopes = useMemo(() => {
    if (!horoscopeData?.readings) return ZODIAC_SIGNS.slice(0, 6).map((s) => ({ ...s, reading: null }));
    return horoscopeData.readings.slice(0, 6);
  }, [horoscopeData]);

  const academyPreview = ACADEMY_LESSONS.slice(0, 4);

  return (
    <div className="home-editorial">
      <PageMeta
        title="The Cosmic Daily — Astrology, Birth Charts & Daily Horoscopes"
        description="Explore daily horoscopes for all 12 Western zodiac signs, personal tropical natal charts, tarot reflections, compatibility, and astronomical moon phases."
        path="/"
      />

      {/* 1. Premium Celestial Hero */}
      <section className="hero home-hero" aria-labelledby="home-hero-heading">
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

          <p className="hero-date">
            <span className="date-label">India (IST)</span>
            <span className="date-separator" aria-hidden="true">•</span>
            <time dateTime={localDateKey || undefined}>{localDateDisplay}</time>
          </p>

          <h1 id="home-hero-heading" className="hero-title">
            Your day, written in the stars.
          </h1>

          <p className="hero-subtitle">
            An independent, privacy-first astrology publication pairing genuine
            astronomical calculations with calm, thoughtful daily reflection.
          </p>

          <div className="home-hero-actions">
            <Link to="/horoscope" className="primary-cosmic-btn">
              Read Today&rsquo;s Horoscopes
            </Link>
            <Link to="/birth-chart" className="secondary-cosmic-btn">
              {activeChart ? 'View My Cosmic Profile' : 'Create My Cosmic Profile'}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="home-band home-intro-band" aria-labelledby="intro-heading">
        <div className="container intro-inner">
          <p className="section-eyebrow">Welcome to The Cosmic Daily</p>
          <h2 id="intro-heading" className="section-title">
            A quieter, more thoughtful home for modern astrology
          </h2>
          <p className="intro-copy">
            From your daily Sun-sign check-in to your exact tropical natal chart,
            lunar phase ephemeris, and 78-card tarot deck, every tool here is
            built cleanly in your browser—with zero accounts, zero tracking, and
            clear separation between real astronomy and reflective interpretation.
          </p>
        </div>
      </section>

      {/* 3. Today's Cosmic Overview */}
      <section className="home-band" aria-labelledby="overview-heading">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">Live Snapshot · {localDateDisplay}</p>
              <h2 id="overview-heading" className="section-title">
                Today&rsquo;s Cosmic Overview
              </h2>
            </div>
          </div>

          <div className="overview-trio-grid">
            <Link to="/moon" className="overview-tile">
              <div className="overview-tile-visual">
                <MoonVisual
                  illumination={moonToday.illumination}
                  waxing={moonToday.waxing}
                  size={60}
                />
              </div>
              <div className="overview-tile-body">
                <span className="overview-label">Live Moon Phase</span>
                <h3>{moonToday.phaseName}</h3>
                <p>
                  {moonToday.illuminationPercent.toFixed(1)}% illuminated · Age{' '}
                  {moonToday.ageDays.toFixed(1)} days
                </p>
              </div>
            </Link>

            <Link to="/tarot" className="overview-tile">
              <div className="overview-tile-glyph" aria-hidden="true">✦</div>
              <div className="overview-tile-body">
                <span className="overview-label">Tarot Card of the Day (IST)</span>
                <h3>{tarotToday.card.name}</h3>
                <p>{tarotToday.card.keywords.join(' · ')}</p>
              </div>
            </Link>

            <Link to="/moon" className="overview-tile">
              <div className="overview-tile-glyph" aria-hidden="true">☽</div>
              <div className="overview-tile-body">
                <span className="overview-label">Next Full Moon (IST)</span>
                <h3>{formatIstDateTime(moonToday.nextFullMoon).split(',')[1]?.trim() || 'Upcoming'}</h3>
                <p>{formatIstDateTime(moonToday.nextFullMoon)}</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Daily Horoscope Previews */}
      <section className="home-band" aria-labelledby="horoscope-preview-heading">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">All 12 Western Sun Signs</p>
              <h2 id="horoscope-preview-heading" className="section-title">
                Daily Horoscope Previews
              </h2>
            </div>
            <Link to="/horoscope" className="text-arrow-link">
              View all 12 signs →
            </Link>
          </div>

          <div className="preview-signs-grid">
            {previewHoroscopes.map((sign) => (
              <Link
                key={sign.id}
                to="/horoscope"
                className="preview-sign-card"
              >
                <div className="preview-sign-top">
                  <ZodiacGlyph id={sign.id} name={sign.name} className="zodiac-glyph" />
                  <div>
                    <h3>{sign.name}</h3>
                    <span>{sign.dateRange}</span>
                  </div>
                </div>
                <p>
                  {sign.reading?.horoscope
                    ? `${sign.reading.horoscope.slice(0, 128)}${
                        sign.reading.horoscope.length > 128 ? '…' : ''
                      }`
                    : 'Open the Daily Horoscope page to view today’s full reading from FreeHoroscopeAPI.'}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Astrology Tools */}
      <section className="home-band" aria-labelledby="tools-heading">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">Interactive Tools</p>
              <h2 id="tools-heading" className="section-title">
                Explore Astrology
              </h2>
            </div>
          </div>

          <div className="features-highlight-grid">
            <article className="feature-highlight-card">
              <div className="feature-highlight-icon" aria-hidden="true">◈</div>
              <p className="feature-highlight-eyebrow">78 Unique Pairings</p>
              <h3 className="feature-highlight-title">Zodiac Compatibility</h3>
              <p className="feature-highlight-desc">
                Compare any two Sun signs across love, friendship, and
                communication with optional Moon and Rising layers.
              </p>
              <Link to="/compatibility" className="feature-highlight-btn">
                Open Compatibility →
              </Link>
            </article>

            <article className="feature-highlight-card">
              <div className="feature-highlight-icon" aria-hidden="true">✦</div>
              <p className="feature-highlight-eyebrow">Complete 78-Card Deck</p>
              <h3 className="feature-highlight-title">Tarot Card of the Day</h3>
              <p className="feature-highlight-desc">
                Reveal your consistent daily draw aligned to Asia/Kolkata, with
                original SVG artwork and full Major &amp; Minor Arcana browsing.
              </p>
              <Link to="/tarot" className="feature-highlight-btn">
                Draw Today&rsquo;s Card →
              </Link>
            </article>

            <article className="feature-highlight-card">
              <div className="feature-highlight-icon" aria-hidden="true">☾</div>
              <p className="feature-highlight-eyebrow">Meeus Ephemeris</p>
              <h3 className="feature-highlight-title">Moon Phase Calendar</h3>
              <p className="feature-highlight-desc">
                Track lunar illumination, age, and monthly principal phases in
                India Standard Time.
              </p>
              <Link to="/moon" className="feature-highlight-btn">
                View Moon Calendar →
              </Link>
            </article>

            <article className="feature-highlight-card">
              <div className="feature-highlight-icon" aria-hidden="true">✧</div>
              <p className="feature-highlight-eyebrow">1080 × 1920 Portrait</p>
              <h3 className="feature-highlight-title">Shareable Cards</h3>
              <p className="feature-highlight-desc">
                Turn today&rsquo;s verified daily horoscope into a refined
                vertical PNG ready for Stories or WhatsApp.
              </p>
              <button
                type="button"
                className="feature-highlight-btn"
                disabled={!horoscopeData?.readings?.length}
                onClick={() => openShareModal(horoscopeData?.readings?.[0]?.id)}
              >
                Create a Share Card →
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* 6. My Cosmic Profile Promotion */}
      <section className="home-band" aria-labelledby="profile-promo-heading">
        <div className="container">
          <div className="editorial-split-card">
            <div className="editorial-split-copy">
              <p className="section-eyebrow">Personalised Natal Chart</p>
              <h2 id="profile-promo-heading" className="section-title">
                Discover Your Cosmic Profile
              </h2>
              <p>
                Enter your birth date, time, and birthplace to calculate real
                tropical planetary longitudes using <code>astronomy-engine</code>,
                historical timezone rules, an interactive natal wheel, Whole Sign
                Houses, live transits, and tailored reflections—stored privately
                in your browser only if you choose.
              </p>
              <div className="home-inline-actions">
                <Link to="/birth-chart" className="primary-cosmic-btn">
                  {activeChart ? 'Open My Profile' : 'Calculate My Birth Chart'}
                </Link>
                <Link to="/year-ahead" className="secondary-cosmic-btn">
                  Your Year Ahead (Stage 6)
                </Link>
              </div>
            </div>
            <div className="editorial-split-art" aria-hidden="true">
              <div className="orbital-emblem">
                <span className="orbit-ring orbit-ring-outer" />
                <span className="orbit-ring orbit-ring-inner" />
                <span className="orbit-center">☉</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7, 8, 9. Cosmic Calendar, Tarot/Moon & Relationship Previews */}
      <section className="home-band" aria-labelledby="upcoming-suite-heading">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">Deepen Your Practice</p>
              <h2 id="upcoming-suite-heading" className="section-title">
                Sky Events, Relationships &amp; Reflection
              </h2>
            </div>
          </div>

          <div className="editorial-trio-grid">
            <article className="editorial-card">
              <span className="meta-pill">Stage 2 · Upcoming</span>
              <h3>Cosmic Calendar</h3>
              <p>
                Follow planetary sign ingresses, Mercury &amp; outer planet
                retrogrades, lunar quarters, and major exact aspects in IST.
              </p>
              <Link to="/cosmic-calendar" className="text-arrow-link">
                Preview Cosmic Calendar →
              </Link>
            </article>

            <article className="editorial-card">
              <span className="meta-pill">Stage 3 · Upcoming</span>
              <h3>Relationship Synastry</h3>
              <p>
                Compare two complete birth charts planet-to-planet—Sun, Moon,
                Venus, Mars, Mercury, and Rising connections—privately offline.
              </p>
              <Link to="/synastry" className="text-arrow-link">
                Preview Synastry →
              </Link>
            </article>

            <article className="editorial-card">
              <span className="meta-pill">Stage 4 · Upcoming</span>
              <h3>Cosmic Journal</h3>
              <p>
                Keep private local daily reflections paired with mood, energy,
                lunar phases, and tarot prompts—never leaving your browser.
              </p>
              <Link to="/journal" className="text-arrow-link">
                Preview Journal →
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 10. Astrology Academy Previews */}
      <section className="home-band" aria-labelledby="academy-preview-heading">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">Astrology Academy · Stage 5</p>
              <h2 id="academy-preview-heading" className="section-title">
                Learn the Language of the Sky
              </h2>
            </div>
            <Link to="/learn" className="text-arrow-link">
              View all 10 lessons →
            </Link>
          </div>

          <div className="academy-preview-grid">
            {academyPreview.map((lesson) => (
              <Link
                key={lesson.slug}
                to={`/learn/${lesson.slug}`}
                className="academy-preview-card"
              >
                <span className="feature-highlight-eyebrow">{lesson.category}</span>
                <h3>{lesson.title}</h3>
                <p>{lesson.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11 & 12. About Summary & Final CTA */}
      <section className="home-band home-final-cta" aria-labelledby="about-summary-heading">
        <div className="container">
          <div className="cta-panel">
            <p className="section-eyebrow">Our Philosophy</p>
            <h2 id="about-summary-heading" className="section-title">
              Astronomy meets thoughtful reflection
            </h2>
            <p>
              The Cosmic Daily keeps your birth details strictly on your device,
              separates calculated ephemeris data from traditional symbolic
              readings, and never fabricates placements or predictions.
            </p>
            <div className="home-hero-actions">
              <Link to="/about" className="secondary-cosmic-btn">
                About The Cosmic Daily
              </Link>
              <Link to="/horoscope" className="primary-cosmic-btn">
                Read Daily Horoscopes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
