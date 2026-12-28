import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function ContactPage() {
  return (
    <div className="feature-page container">
      <PageMeta
        title="Contact"
        description="How to reach or learn more about The Cosmic Daily. Frontend-only publication with zero external form tracking."
        path="/contact"
      />

      <section className="page-hero" aria-labelledby="contact-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Reader Notes</p>
        <h1 id="contact-heading" className="page-title">
          Contact The Cosmic Daily
        </h1>
        <p className="page-subtitle">
          Because The Cosmic Daily is currently a privacy-first, frontend-only
          publication with no backend server, we do not run an on-site form that
          collects or transmits personal messages.
        </p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">Feedback &amp; Bug Reports</h2>
          <p>
            Notice an unusual timezone edge case, missing birthplace coordinate,
            or mobile layout issue? You can share feedback via the project&rsquo;s
            repository issues or maintainer channel linked with the deployed site.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Data Attribution</h2>
          <p>
            Daily Sun-sign readings are fetched live in your browser from{' '}
            <a
              href="https://freehoroscopeapi.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-arrow-link"
            >
              FreeHoroscopeAPI
            </a>
            . All natal chart, compatibility, tarot, and lunar ephemeris features
            run entirely locally.
          </p>
        </article>

        <article className="insight-card insight-card-wide">
          <h2 className="insight-title">Helpful Links</h2>
          <div className="home-inline-actions">
            <Link to="/" className="secondary-cosmic-btn">Home</Link>
            <Link to="/horoscope" className="secondary-cosmic-btn">Daily Horoscope</Link>
            <Link to="/birth-chart" className="secondary-cosmic-btn">My Cosmic Profile</Link>
            <Link to="/about" className="secondary-cosmic-btn">About</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
