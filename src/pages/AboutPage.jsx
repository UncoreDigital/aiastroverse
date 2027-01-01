import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <div className="feature-page container">
      <PageMeta
        title={t('common.about')}
        description="About The Cosmic Daily's privacy-first design and calculation sources."
        path="/about"
      />

      <section className="app-page-head" aria-labelledby="about-heading">
        <p className="page-eyebrow">{t('about.eyebrow')}</p>
        <h1 id="about-heading" className="app-page-title">
          {t('about.title')}
        </h1>
        <p className="app-page-sub">{t('about.subtitle')}</p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">{t('about.approachTitle')}</h2>
          <p>{t('about.approachBody')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('about.privacyTitle')}</h2>
          <ul className="insight-list">
            <li>{t('about.privacy1')}</li>
            <li>{t('about.privacy2')}</li>
            <li>{t('about.privacy3')}</li>
          </ul>
        </article>

        <article className="insight-card insight-card-wide">
          <h2 className="insight-title">{t('aboutExtra.sourcesTitle')}</h2>
          <ul className="insight-list">
            <li>{t('aboutExtra.sourceAstro')}</li>
            <li>{t('aboutExtra.sourceTz')}</li>
            <li>{t('aboutExtra.sourceMediaPipe')}</li>
            <li>
              <a className="legal-inline-link" href="https://www.geonames.org/" target="_blank" rel="noreferrer">
                {t('aboutExtra.sourceGeoNames')}
              </a>{' '}
              {t('aboutExtra.sourceGeoNamesDesc')}
            </li>
            <li>
              <a className="legal-inline-link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                {t('aboutExtra.sourceOsm')}
              </a>{' '}
              {t('aboutExtra.sourceOsmDesc')}
            </li>
          </ul>
          <div className="home-inline-actions" style={{ marginTop: '1rem' }}>
            <Link to="/palm-reading" className="primary-cosmic-btn">{t('aboutExtra.sourcesCtaPalm')}</Link>
            <Link to="/explore" className="secondary-cosmic-btn">{t('aboutExtra.sourcesCtaExplore')}</Link>
            <Link to="/privacy" className="secondary-cosmic-btn">{t('common.privacy')}</Link>
            <Link to="/terms" className="secondary-cosmic-btn">{t('common.terms')}</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
