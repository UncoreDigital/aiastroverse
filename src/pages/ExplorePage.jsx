import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function ExplorePage() {
  const { t } = useLanguage();

  const groups = [
    {
      title: t('explore.groupDaily'),
      items: [
        { to: '/palm-reading', label: t('nav.palmReader'), desc: t('explore.palmDesc'), icon: '✋', accent: true },
        { to: '/tarot', label: t('explore.tarotTitle'), desc: t('explore.tarotDesc'), icon: '◈' },
        { to: '/moon', label: t('nav.moonCalendar'), desc: t('explore.moonDesc'), icon: '☾' },
        { to: '/cosmic-calendar', label: t('nav.cosmicCalendar'), desc: t('explore.calendarDesc'), icon: '◷' },
      ],
    },
    {
      title: t('explore.groupWestern'),
      items: [
        { to: '/horoscope', label: t('nav.dailyHoroscope'), desc: t('explore.horoscopeDesc'), icon: '✦' },
        { to: '/birth-chart', label: t('explore.birthChartTitle'), desc: t('explore.birthChartDesc'), icon: '☉' },
        { to: '/compatibility', label: t('nav.compatibility'), desc: t('explore.compatDesc'), icon: '∞' },
        { to: '/synastry', label: t('nav.synastry'), desc: t('explore.synastryDesc'), icon: '◎' },
      ],
    },
    {
      title: t('explore.groupSpace'),
      items: [
        { to: '/my-cosmic-space', label: t('explore.spaceTitle'), desc: t('explore.spaceDesc'), icon: '◇' },
        { to: '/journal', label: t('explore.journalTitle'), desc: t('explore.journalDesc'), icon: '✎' },
        { to: '/learn', label: t('explore.academyTitle'), desc: t('explore.academyDesc'), icon: '▤' },
      ],
    },
  ];

  return (
    <div className="feature-page container explore-page">
      <PageMeta
        title={t('explore.title')}
        description="Browse all tools and readings inside The Cosmic Daily."
        path="/explore"
      />

      <section className="app-page-head" aria-labelledby="explore-heading">
        <p className="page-eyebrow">{t('explore.eyebrow')}</p>
        <h1 id="explore-heading" className="app-page-title">
          {t('explore.title')}
        </h1>
      </section>

      <Link to="/vedic" className="explore-vedic-banner" style={{ textDecoration: 'none' }}>
        <span className="meta-pill">{t('explore.primaryBadge')}</span>
        <div>
          <h2>{t('explore.vedicBannerTitle')}</h2>
          <p>{t('explore.vedicBannerDesc')}</p>
        </div>
        <span className="companion-arrow" aria-hidden="true">›</span>
      </Link>

      {groups.map((group) => (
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
        <Link to="/about">{t('common.about')}</Link>
        <Link to="/contact">{t('common.contact')}</Link>
        <Link to="/privacy">{t('common.privacy')}</Link>
        <Link to="/terms">{t('common.terms')}</Link>
      </div>
    </div>
  );
}
