const FEATURE_ITEMS = [
  {
    id: 'profile',
    eyebrow: 'Natal Chart',
    title: 'My Cosmic Profile',
    description: 'Big Three, placements, houses, aspects, and daily transits.',
    cta: 'Build My Profile',
    icon: '☉',
    route: 'profile',
  },
  {
    id: 'compatibility',
    eyebrow: '78 Pairings',
    title: 'Zodiac Compatibility',
    description: 'Love, friendship, and communication scores for any two signs.',
    cta: 'Explore Compatibility',
    icon: '◈',
    route: 'compatibility',
  },
  {
    id: 'tarot',
    eyebrow: 'Major & Minor Arcana',
    title: 'Tarot Card of the Day',
    description: 'Daily reflection card and the complete 78-card deck.',
    cta: 'Draw Today’s Card',
    icon: '✦',
    route: 'tarot',
  },
  {
    id: 'moon',
    eyebrow: 'Lunar Cycle',
    title: 'Moon Phase Calendar',
    description: 'Live phase, illumination, and upcoming New and Full Moons.',
    cta: 'View Moon Calendar',
    icon: '☾',
    route: 'moon',
  },
  {
    id: 'share',
    eyebrow: '1080 × 1920 Portrait',
    title: 'Shareable Horoscope Cards',
    description: 'Download or share today’s reading for Stories and Status.',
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
