import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function AboutPage() {
  return (
    <div className="feature-page container">
      <PageMeta
        title="About"
        description="About The Cosmic Daily's privacy-first design and calculation sources."
        path="/about"
      />

      <section className="app-page-head" aria-labelledby="about-heading">
        <p className="page-eyebrow">Publication</p>
        <h1 id="about-heading" className="app-page-title">
          About The Cosmic Daily
        </h1>
        <p className="app-page-sub">
          Calm, privacy-first astrology and palmistry grounded in local browser calculations.
        </p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">Approach</h2>
          <p>
            Calculated sky data and traditional reflective readings are always kept
            separate. Content is for personal reflection—not scientific, medical,
            or financial advice.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Privacy</h2>
          <ul className="insight-list">
            <li>Auth and saved readings use Supabase with Row Level Security.</li>
            <li>Birth details and palm photos stay on your device unless you opt in to save them.</li>
            <li>Offline city coordinates and timezones avoid external tracking calls.</li>
          </ul>
        </article>

        {/* <article className="insight-card insight-card-wide">
          <h2 className="insight-title">Sources</h2>
          <ul className="insight-list">
            <li><code>astronomy-engine</code> — local planetary &amp; lunar ephemeris (MIT).</li>
            <li><code>tz-lookup</code> — offline IANA timezone lookup (CC0-1.0).</li>
            <li><code>@mediapipe/tasks-vision</code> — on-device hand landmarks (Apache-2.0).</li>
            <li>
              <a className="legal-inline-link" href="https://www.geonames.org/" target="_blank" rel="noreferrer">
                GeoNames India Gazetteer
              </a>{' '}
              — offline cities, towns, villages, talukas &amp; districts (CC-BY-4.0).
            </li>
            <li>
              <a className="legal-inline-link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                OpenStreetMap contributors
              </a>{' '}
              — supplementary urban localities &amp; Porbandar villages (ODbL-1.0).
            </li>
          </ul>
          <div className="home-inline-actions" style={{ marginTop: '1rem' }}>
            <Link to="/palm-reading" className="primary-cosmic-btn">Palm Reader</Link>
            <Link to="/explore" className="secondary-cosmic-btn">Explore Tools</Link>
            <Link to="/privacy" className="secondary-cosmic-btn">Privacy Policy</Link>
            <Link to="/terms" className="secondary-cosmic-btn">Terms of Use</Link>
          </div>
        </article> */}
      </div>
    </div>
  );
}
