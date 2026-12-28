import { Link } from 'react-router-dom';
import { EXPLORE_LINKS, MY_SPACE_LINKS } from '../data/siteRoutes.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-brand-link">
            <span className="footer-star" aria-hidden="true">
              ✦
            </span>
            <span>The Cosmic Daily</span>
          </Link>
          <p className="footer-tagline">
            An independent, privacy-first astrology publication blending genuine
            astronomical calculations with thoughtful daily reflection.
          </p>
          <p className="footer-credit">
            Daily readings{' '}
            <a
              href="https://freehoroscopeapi.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Powered by FreeHoroscopeAPI
            </a>
          </p>
        </div>

        <nav className="footer-col" aria-label="Explore astrology">
          <h3 className="footer-col-title">Explore</h3>
          <Link to="/horoscope">Daily Horoscope</Link>
          {EXPLORE_LINKS.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>

        <nav className="footer-col" aria-label="My Cosmic Space">
          <h3 className="footer-col-title">My Cosmic Space</h3>
          {MY_SPACE_LINKS.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>

        <nav className="footer-col" aria-label="Publication">
          <h3 className="footer-col-title">Publication</h3>
          <Link to="/learn">Astrology Academy</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>

      <div className="container footer-bottom">
        <p>
          Astrological content, tarot prompts, and compatibility scores are
          offered as traditional reflective frameworks and entertainment—not
          scientific predictions or professional advice. Astronomical moon and
          planetary positions are calculated locally using{' '}
          <code>astronomy-engine</code>.
        </p>
      </div>
    </footer>
  );
}
