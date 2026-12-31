import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function ContactPage() {
  return (
    <div className="feature-page container">
      <PageMeta
        title="Contact"
        description="Contact and feedback details for The Cosmic Daily."
        path="/contact"
      />

      <section className="app-page-head" aria-labelledby="contact-heading">
        <p className="page-eyebrow">Support</p>
        <h1 id="contact-heading" className="app-page-title">
          Contact The Cosmic Daily
        </h1>
        <p className="app-page-sub">
          We don&rsquo;t run an on-site tracking form—keeping feedback simple and private.
        </p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">Feedback &amp; Issues</h2>
          <p>
            Spotted a layout glitch, timezone edge case, or missing city? Share it
            via the project repository or maintainer contact linked with this app.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Calculations</h2>
          <p>
            All horoscopes, charts, moon phases, tarot draws, and palm checks run
            locally in your browser using <code>astronomy-engine</code> and MediaPipe.
          </p>
        </article>
      </div>

      <div className="explore-meta-links" style={{ marginTop: '1.25rem' }}>
        <Link to="/">Home</Link>
        <Link to="/explore">Explore</Link>
        <Link to="/about">About</Link>
      </div>
    </div>
  );
}
