const FEATURE_ITEMS = [
  {
    id: 'profile',
    eyebrow: 'Personalised Natal Chart',
    title: 'My Cosmic Profile',
    description:
      'Generate your real tropical birth chart wheel, Big Three, planetary placements, houses, aspects, and live transits right in your browser.',
    cta: 'Build My Profile',
    icon: '☉',
    route: 'profile',
  },
  {
    id: 'compatibility',
    eyebrow: '78 Unique Pairings',
    title: 'Zodiac Compatibility',
    description:
      'Compare any two sun signs—including same-sign matches—across love, friendship, and communication using classical aspects.',
    cta: 'Explore Compatibility',
    icon: '◈',
    route: 'compatibility',
  },
  {
    id: 'tarot',
    eyebrow: 'Major & Minor Arcana',
    title: 'Tarot Card of the Day',
    description:
      'Reveal a consistent daily reflection card from the 78-card deck aligned to India timezone, or browse the complete Arcana.',
    cta: 'Draw Today’s Card',
    icon: '✦',
    route: 'tarot',
  },
  {
    id: 'moon',
    eyebrow: 'Astronomical Ephemeris',
    title: 'Moon Phase Calendar',
    description:
      'Follow the live lunar phase, illumination, moon age, and upcoming New and Full Moons calculated for Asia/Kolkata.',
    cta: 'View Moon Calendar',
    icon: '☾',
    route: 'moon',
  },
  {
    id: 'share',
    eyebrow: '1080 × 1920 Portrait',
    title: 'Shareable Horoscope Cards',
    description:
      'Turn today’s real daily horoscope into a refined vertical graphic ready for Instagram Stories, WhatsApp, or download.',
    cta: 'Create a Card',
    icon: '✧',
    route: 'share',
  },
];

export default function FeatureHighlights({
  onNavigate,
  onOpenShareModal,
  canShareHoroscope,
}) {
  return (
    <section
      className="features-highlight-section"
      aria-labelledby="explore-features-heading"
    >
      <div className="container">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">Beyond the Daily Forecast</p>
            <h2 id="explore-features-heading" className="section-title">
              Explore The Cosmic Daily
            </h2>
          </div>
        </div>

        <div className="features-highlight-grid">
          {FEATURE_ITEMS.map((item) => {
            const isShare = item.route === 'share';
            return (
              <article key={item.id} className="feature-highlight-card">
                <div className="feature-highlight-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <p className="feature-highlight-eyebrow">{item.eyebrow}</p>
                <h3 className="feature-highlight-title">{item.title}</h3>
                <p className="feature-highlight-desc">{item.description}</p>
                <button
                  type="button"
                  className="feature-highlight-btn"
                  disabled={isShare && !canShareHoroscope}
                  onClick={() => {
                    if (isShare) onOpenShareModal();
                    else onNavigate(item.route);
                  }}
                >
                  {item.cta} →
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
