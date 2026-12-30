import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';
import PalmHeroVisual from '../components/palm/PalmHeroVisual.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { getMoonPhaseDetails } from '../utils/moonCalculations.js';
import { getDailyTarotCard } from '../utils/tarotSelection.js';
import { PALMISTRY_DISCLAIMER } from '../data/palmistryKnowledgeBase.js';

const PALM_STEPS = [
  {
    num: '01',
    title: 'Choose Hand & Capture',
    text: 'Select your left or right hand, then use your live camera or upload a clear palm photograph.',
  },
  {
    num: '02',
    title: 'Private On-Device Analysis',
    text: 'MediaPipe maps hand geometry and an experimental crease pipeline inspects visible heart, head, life, and fate lines locally in your browser.',
  },
  {
    num: '03',
    title: 'Personalised Palmistry Report',
    text: 'Explore structured observations paired with traditional interpretations, clear confidence labels, and optional consent-based saving.',
  },
];

const WESTERN_TOOLS = [
  {
    to: '/horoscope',
    title: 'Daily Horoscopes',
    meta: 'Western Tropical · 12 Signs',
    desc: 'Transit-driven daily readings calculated locally for the Asia/Kolkata date.',
  },
  {
    to: '/birth-chart',
    title: 'My Cosmic Profile',
    meta: 'Western Tropical · Natal Chart',
    desc: 'Planetary longitudes, Whole Sign houses, essential dignities, and personal daily transits.',
  },
  {
    to: '/compatibility',
    title: 'Zodiac Compatibility',
    meta: 'Western · 78 Pairings',
    desc: 'Deterministic Sun-sign pairings with optional Moon and Rising layers.',
  },
  {
    to: '/synastry',
    title: 'Relationship Synastry',
    meta: 'Western Tropical · Two Charts',
    desc: 'Planet-to-planet aspects, dual wheel, and structured relationship themes.',
  },
  {
    to: '/cosmic-calendar',
    title: 'Cosmic Calendar',
    meta: 'Ephemeris · IST',
    desc: 'Monthly sign ingresses, planetary aspects, retrogrades, and lunar events.',
  },
  {
    to: '/learn',
    title: 'Astrology Academy',
    meta: '10 Planned Lessons',
    desc: 'Guides to signs, planets, houses, aspects, and thoughtful chart reading.',
  },
];

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth();
  const { now, localDateDisplay, localDateKey } = useCosmic();

  const moonToday = useMemo(() => getMoonPhaseDetails(now), [now]);
  const tarotToday = useMemo(() => getDailyTarotCard(now), [now]);

  // If unauthenticated, send CTA straight to sign-in while preserving /palm-reading as destination.
  // While auth session is still resolving, route to /palm-reading so AuthGate handles it gracefully.
  const palmCtaTo = !isLoading && !isAuthenticated ? '/auth' : '/palm-reading';
  const palmCtaState =
    !isLoading && !isAuthenticated ? { from: { pathname: '/palm-reading' } } : undefined;

  return (
    <div className="palm-landing">
      <PageMeta
        title="The Cosmic Daily — Palm Reader & Astrology"
        description="Explore traditional palmistry with personalised, on-device palm reading analysis—alongside upcoming Vedic astrology, tarot reflections, and lunar tracking."
        path="/"
      />

      {/* 1. Dominant Palm Reader Hero */}
      <section className="palm-landing-hero" aria-labelledby="palm-hero-heading">
        <div className="container palm-hero-grid">
          <div className="palm-hero-copy">
            <p className="palm-hero-eyebrow">
              <span className="palm-eyebrow-star" aria-hidden="true">✦</span>
              <span>Live Palm Reading · On-Device Analysis</span>
            </p>

            <h1 id="palm-hero-heading" className="palm-hero-title">
              Your hands tell a story.
            </h1>

            <p className="palm-hero-subtitle">
              A calm, personalised window into traditional palmistry. Capture a
              photo or use your live camera to inspect hand proportions and
              visible heart, head, life, and fate lines—processed privately in
              your browser for thoughtful self-reflection.
            </p>

            <div className="palm-hero-actions">
              <Link
                to={palmCtaTo}
                state={palmCtaState}
                className="primary-cosmic-btn palm-hero-cta"
              >
                Explore Your Palm Reading
              </Link>
              <a href="#how-palm-works" className="palm-hero-secondary-link">
                See how it works ↓
              </a>
            </div>

            {!isLoading && !isAuthenticated && (
              <p className="palm-hero-auth-note">
                Sign in with Google or email to begin your private reading.
              </p>
            )}

            <dl className="palm-hero-meta" aria-label="Palm Reader highlights">
              <div>
                <dt>Input</dt>
                <dd>Live camera or photo upload</dd>
              </div>
              <div>
                <dt>Privacy</dt>
                <dd>Processed locally on your device</dd>
              </div>
              <div>
                <dt>Readings</dt>
                <dd>Left &amp; right hand traditions</dd>
              </div>
            </dl>
          </div>

          <PalmHeroVisual />
        </div>
      </section>

      {/* 2. How the Palm Reader Works (quiet 3-step editorial band) */}
      <section
        id="how-palm-works"
        className="landing-band palm-process-band"
        aria-labelledby="palm-process-heading"
      >
        <div className="container">
          <div className="landing-section-head">
            <p className="section-eyebrow">Traditional Palmistry</p>
            <h2 id="palm-process-heading" className="section-title">
              From a quiet photograph to a traceable reading
            </h2>
          </div>

          <ol className="palm-process-list">
            {PALM_STEPS.map((item) => (
              <li key={item.num} className="palm-process-item">
                <span className="palm-process-num" aria-hidden="true">
                  {item.num}
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>

          <p className="palm-landing-disclaimer">
            <strong>Please note:</strong> {PALMISTRY_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* 3. Vedic Astrology — Primary Direction (distinct from Western engine) */}
      <section className="landing-band vedic-band" aria-labelledby="vedic-heading">
        <div className="container vedic-split">
          <div className="vedic-emblem-col" aria-hidden="true">
            <svg
              className="vedic-wheel-svg"
              viewBox="0 0 240 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="120" cy="120" r="102" stroke="rgba(223, 192, 122, 0.28)" strokeWidth="1" />
              <circle cx="120" cy="120" r="78" stroke="rgba(183, 169, 230, 0.26)" strokeWidth="0.9" strokeDasharray="3 5" />
              <circle cx="120" cy="120" r="46" stroke="rgba(223, 192, 122, 0.36)" strokeWidth="1" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="120"
                  y1="18"
                  x2="120"
                  y2="42"
                  stroke="rgba(223, 192, 122, 0.35)"
                  strokeWidth="0.9"
                  transform={`rotate(${deg} 120 120)`}
                />
              ))}
              <path
                d="M120 66 L132 108 L174 120 L132 132 L120 174 L108 132 L66 120 L108 108 Z"
                stroke="rgba(240, 223, 168, 0.65)"
                strokeWidth="1"
                fill="rgba(223, 192, 122, 0.06)"
              />
              <circle cx="120" cy="120" r="6" fill="#f0dfa8" fillOpacity="0.82" />
            </svg>
          </div>

          <div className="vedic-copy-col">
            <p className="section-eyebrow">Primary Astrology System · In Preparation</p>
            <h2 id="vedic-heading" className="section-title">
              Vedic Astrology (Jyotish)
            </h2>
            <p className="vedic-intro">
              Vedic astrology is our primary astrology system going forward. We are
              building a dedicated sidereal engine—kept strictly separate from our
              existing Western tropical tools—so Rashis, Nakshatras, and Dashas
              will never be confused with or relabelled from Western calculations.
            </p>
            <ul className="vedic-pillars">
              <li>
                <strong>Sidereal Zodiac &amp; Ayanamsa</strong>
                <span>Separate astronomical reference frame from tropical Western charts</span>
              </li>
              <li>
                <strong>Janma Nakshatras &amp; Moon Focus</strong>
                <span>Lunar-mansion perspectives rooted in traditional Jyotish</span>
              </li>
              <li>
                <strong>Dedicated Future Engine</strong>
                <span>Zero Western-to-Vedic relabelling; clearly marked system boundaries</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Secondary Features — Calm Editorial Index */}
      <section className="landing-band companion-band" aria-labelledby="companion-heading">
        <div className="container">
          <div className="landing-section-head landing-section-row">
            <div>
              <p className="section-eyebrow">
                Companion Features · <time dateTime={localDateKey || undefined}>{localDateDisplay}</time>
              </p>
              <h2 id="companion-heading" className="section-title">
                Also at The Cosmic Daily
              </h2>
            </div>
            {isAuthenticated && (
              <Link to="/my-cosmic-space" className="text-arrow-link">
                Open My Cosmic Space →
              </Link>
            )}
          </div>

          {/* Quiet Today's Reflections Strip */}
          <div className="companion-spotlight-row">
            <Link to="/moon" className="companion-spotlight-item">
              <MoonVisual
                illumination={moonToday.illumination}
                waxing={moonToday.waxing}
                size={52}
              />
              <div>
                <span className="overview-label">Moon Phase · IST</span>
                <h3>{moonToday.phaseName}</h3>
                <p>
                  {moonToday.illuminationPercent.toFixed(1)}% illuminated · Age{' '}
                  {moonToday.ageDays.toFixed(1)} days
                </p>
              </div>
              <span className="companion-arrow" aria-hidden="true">→</span>
            </Link>

            <Link to="/tarot" className="companion-spotlight-item">
              <span className="companion-glyph" aria-hidden="true">✦</span>
              <div>
                <span className="overview-label">Tarot Card of the Day · IST</span>
                <h3>{tarotToday.card.name}</h3>
                <p>{tarotToday.card.keywords.join(' · ')}</p>
              </div>
              <span className="companion-arrow" aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Western Tropical Astrology Directory (explicitly labelled distinct system) */}
          <div className="western-directory">
            <div className="western-directory-head">
              <h3>Western Tropical Astrology Tools</h3>
              <p>
                Calculated with our existing Western tropical ephemeris engine—kept
                distinct from the upcoming Vedic (sidereal) system.
              </p>
            </div>

            <div className="editorial-index-grid">
              {WESTERN_TOOLS.map((tool) => (
                <Link key={tool.to} to={tool.to} className="editorial-index-row">
                  <div className="editorial-index-main">
                    <span className="editorial-index-meta">{tool.meta}</span>
                    <h4>{tool.title}</h4>
                    <p>{tool.desc}</p>
                  </div>
                  <span className="companion-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Quiet Closing CTA */}
      <section className="landing-band landing-closing-band" aria-labelledby="closing-heading">
        <div className="container landing-closing-inner">
          <div className="hero-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✦</span>
            <span className="ornament-line" />
          </div>
          <h2 id="closing-heading" className="section-title">
            Begin with what is already in your hands
          </h2>
          <p>
            No fabricated readings, no hidden uploads—just clear traditional
            symbolism grounded in private, browser-based observation.
          </p>
          <div className="landing-closing-actions">
            <Link
              to={palmCtaTo}
              state={palmCtaState}
              className="primary-cosmic-btn palm-hero-cta"
            >
              Explore Your Palm Reading
            </Link>
            <Link to="/about" className="palm-hero-secondary-link">
              About The Cosmic Daily
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
