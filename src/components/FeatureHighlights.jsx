import { useLanguage } from '../i18n/LanguageContext.jsx';

const FEATURE_ITEMS = [
  {
    id: 'profile',
    eyebrowKey: 'highlights.profileEyebrow',
    titleKey: 'highlights.profileTitle',
    descKey: 'highlights.profileDesc',
    ctaKey: 'highlights.profileCta',
    icon: '☉',
    route: 'profile',
  },
  {
    id: 'compatibility',
    eyebrowKey: 'highlights.compatEyebrow',
    titleKey: 'highlights.compatTitle',
    descKey: 'highlights.compatDesc',
    ctaKey: 'highlights.compatCta',
    icon: '◈',
    route: 'compatibility',
  },
  {
    id: 'tarot',
    eyebrowKey: 'highlights.tarotEyebrow',
    titleKey: 'highlights.tarotTitle',
    descKey: 'highlights.tarotDesc',
    ctaKey: 'highlights.tarotCta',
    icon: '✦',
    route: 'tarot',
  },
  {
    id: 'moon',
    eyebrowKey: 'highlights.moonEyebrow',
    titleKey: 'highlights.moonTitle',
    descKey: 'highlights.moonDesc',
    ctaKey: 'highlights.moonCta',
    icon: '☾',
    route: 'moon',
  },
  {
    id: 'share',
    eyebrowKey: 'highlights.shareEyebrow',
    titleKey: 'highlights.shareTitle',
    descKey: 'highlights.shareDesc',
    ctaKey: 'highlights.shareCta',
    icon: '✧',
    route: 'share',
  },
];

export default function FeatureHighlights({
  onNavigate,
  onOpenShareModal,
  canShareHoroscope,
}) {
  const { t } = useLanguage();

  return (
    <section
      className="features-highlight-section"
      aria-labelledby="explore-features-heading"
    >
      <div className="container">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">{t('highlights.eyebrow')}</p>
            <h2 id="explore-features-heading" className="section-title">
              {t('highlights.title')}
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
                <p className="feature-highlight-eyebrow">{t(item.eyebrowKey)}</p>
                <h3 className="feature-highlight-title">{t(item.titleKey)}</h3>
                <p className="feature-highlight-desc">{t(item.descKey)}</p>
                <button
                  type="button"
                  className="feature-highlight-btn"
                  disabled={isShare && !canShareHoroscope}
                  onClick={() => {
                    if (isShare) onOpenShareModal();
                    else onNavigate(item.route);
                  }}
                >
                  {t(item.ctaKey)} →
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
