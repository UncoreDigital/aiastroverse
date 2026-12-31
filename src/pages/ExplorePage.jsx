import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

const GROUPS = [
  {
    title: 'Primary · Vedic & Daily',
    items: [
      { to: '/vedic', label: 'Vedic Kundli', desc: 'D1, D9, Dasha & Gochar', icon: 'ॐ', accent: true },
      { to: '/palm-reading', label: 'Palm Reader', desc: 'Private on-device scan', icon: '✋', accent: true },
      { to: '/tarot', label: 'Tarot of the Day', desc: '78-card Arcana deck', icon: '◈' },
      { to: '/moon', label: 'Moon Calendar', desc: 'Phases & illumination', icon: '☾' },
    ],
  },
  {
    title: 'Western Astrology (Separate System)',
    items: [
      { to: '/horoscope', label: 'Daily Horoscope', desc: 'Tropical · 12 signs', icon: '✦' },
      { to: '/birth-chart', label: 'Western Cosmic Profile', desc: 'Tropical natal chart', icon: '☉' },
      { to: '/compatibility', label: 'Compatibility', desc: '78 Sun-sign pairings', icon: '∞' },
      { to: '/synastry', label: 'Synastry', desc: 'Two-chart comparison', icon: '◎' },
    ],
  },
  {
    title: 'Timing, Archive & Learning',
    items: [
      { to: '/cosmic-calendar', label: 'Cosmic Calendar', desc: 'Transits & retrogrades', icon: '◷' },
      { to: '/my-cosmic-space', label: 'My Space', desc: 'Saved readings & account', icon: '◇' },
      { to: '/journal', label: 'Cosmic Journal', desc: 'Coming soon', icon: '✎' },
      { to: '/learn', label: 'Academy', desc: '10 planned lessons', icon: '▤' },
    ],
  },
];

export default function ExplorePage() {
  return (
    <div className="feature-page container explore-page">
      <PageMeta
        title="Explore"
        description="Browse all tools and readings inside The Cosmic Daily."
        path="/explore"
      />

      <section className="app-page-head" aria-labelledby="explore-heading">
        <p className="page-eyebrow">Directory</p>
        <h1 id="explore-heading" className="app-page-title">
          Explore
        </h1>
      </section>

      <Link to="/vedic" className="explore-vedic-banner" style={{ textDecoration: 'none' }}>
        <span className="meta-pill">Primary System</span>
        <div>
          <h2>Vedic Astrology (Jyotish)</h2>
          <p>Sidereal Lahiri Kundli (D1), Navamsa (D9), Vimshottari Dasha &amp; Gochar—open now.</p>
        </div>
        <span className="companion-arrow" aria-hidden="true">›</span>
      </Link>

      {GROUPS.map((group) => (
        <section key={group.title} className="explore-group" aria-label={group.title}>
          <h2 className="explore-group-title">{group.title}</h2>
          <div className="explore-grid">
            {group.items.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`explore-tile ${item.accent ? 'is-accent' : ''}`}
              >
                <span className="explore-tile-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <div className="explore-tile-body">
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </div>
                <span className="companion-arrow" aria-hidden="true">›</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <div className="explore-meta-links">
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
      </div>
    </div>
  );
}
