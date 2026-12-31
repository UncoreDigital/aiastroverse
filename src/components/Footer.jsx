import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer app-footer">
      <div className="container app-footer-inner">
        <div className="app-footer-links">
          <Link to="/explore">Explore</Link>
          <Link to="/learn">Academy</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <p className="app-footer-copy">
          Original daily readings by <strong>The Cosmic Daily</strong> · Reflective entertainment, not scientific prediction. Calculated locally via <code>astronomy-engine</code>.
        </p>
      </div>
    </footer>
  );
}
