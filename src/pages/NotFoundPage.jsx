import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function NotFoundPage() {
  return (
    <div className="feature-page container">
      <PageMeta
        title="Page Not Found"
        description="The requested page could not be found on The Cosmic Daily."
        path="/404"
      />

      <section className="error-card not-found-card" aria-labelledby="not-found-heading">
        <div className="error-emblem" aria-hidden="true">✧</div>
        <p className="page-eyebrow">404 · Lost in the Constellations</p>
        <h1 id="not-found-heading" className="error-title">
          This page could not be found
        </h1>
        <p className="error-message">
          The sky map you&rsquo;re looking for may have moved or doesn&rsquo;t
          exist. Head back to today&rsquo;s readings or explore the main menu.
        </p>
        <div className="home-inline-actions" style={{ justifyContent: 'center' }}>
          <Link to="/" className="primary-cosmic-btn">
            Return Home
          </Link>
          <Link to="/horoscope" className="secondary-cosmic-btn">
            Daily Horoscope
          </Link>
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            My Cosmic Profile
          </Link>
        </div>
      </section>
    </div>
  );
}
