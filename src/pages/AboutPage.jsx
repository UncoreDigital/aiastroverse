import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function AboutPage() {
  return (
    <div className="feature-page container">
      <PageMeta
        title="About"
        description="Learn about The Cosmic Daily's mission, privacy-first local architecture, astronomical calculation sources, and editorial approach."
        path="/about"
      />

      <section className="page-hero" aria-labelledby="about-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">About the Publication</p>
        <h1 id="about-heading" className="page-title">
          About The Cosmic Daily
        </h1>
        <p className="page-subtitle">
          An independent astrology publication crafted for calm reading,
          astronomical transparency, and visitor privacy.
        </p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">Our Approach</h2>
          <p>
            The Cosmic Daily treats astrology as a timeless symbolic language for
            self-reflection, creative curiosity, and mindful storytelling—never as
            a substitute for science, medicine, financial advice, or personal
            judgment.
          </p>
          <p style={{ marginTop: '0.85rem' }}>
            Wherever astronomy and symbolism meet, we label calculated sky facts
            separately from traditional interpretive commentary.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Privacy by Design</h2>
          <ul className="insight-list">
            <li>Account sign-in and personal saved readings use Supabase Auth with Row Level Security.</li>
            <li>Birth details and palm photographs never leave your browser without explicit consent.</li>
            <li>Local Cosmic Profile saving remains strictly opt-in with one-click deletion.</li>
            <li>Offline city coordinates and timezone resolution avoid third-party geocoding calls.</li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Calculation Sources &amp; Libraries</h2>
          <ul className="insight-list">
            <li>
              <strong>Planetary positions &amp; transits:</strong>{' '}
              <code>astronomy-engine</code> (VSOP87 / ELP-based ephemeris, MIT license).
            </li>
            <li>
              <strong>Moon phases:</strong> Jean Meeus, <em>Astronomical Algorithms</em> (Chapters 48 &amp; 49).
            </li>
            <li>
              <strong>Offline timezones:</strong> <code>tz-lookup</code> (CC0-1.0) paired with the browser&rsquo;s built-in IANA TZDB via <code>Intl.DateTimeFormat</code>.
            </li>
            <li>
              <strong>Daily Sun-sign horoscopes:</strong> Dynamically composed
              from live <code>astronomy-engine</code> planetary positions,
              retrogrades, lunar phases, and applying/separating aspects mapped
              into Whole Sign houses for each sign (canonical 12:00 IST snapshot).
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Explore the Platform</h2>
          <p style={{ marginBottom: '1rem' }}>
            Start with today&rsquo;s horoscope, build your tropical natal chart, or
            follow upcoming expansion stages across the publication.
          </p>
          <div className="home-inline-actions">
            <Link to="/horoscope" className="primary-cosmic-btn">
              Daily Horoscope
            </Link>
            <Link to="/birth-chart" className="secondary-cosmic-btn">
              My Cosmic Profile
            </Link>
            <Link to="/contact" className="secondary-cosmic-btn">
              Contact
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
