import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="feature-page container">
      <PageMeta
        title={t('notFound.title')}
        description="The requested page could not be found on The Cosmic Daily."
        path="/404"
      />

      <section className="error-card not-found-card" aria-labelledby="not-found-heading">
        <div className="error-emblem" aria-hidden="true">✧</div>
        <p className="page-eyebrow">{t('notFound.eyebrow')}</p>
        <h1 id="not-found-heading" className="error-title">
          {t('notFound.title')}
        </h1>
        <p className="error-message">{t('notFound.message')}</p>
        <div className="home-inline-actions" style={{ justifyContent: 'center' }}>
          <Link to="/" className="primary-cosmic-btn">
            {t('notFound.returnHome')}
          </Link>
          <Link to="/horoscope" className="secondary-cosmic-btn">
            {t('nav.dailyHoroscope')}
          </Link>
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            {t('nav.birthChart')}
          </Link>
        </div>
      </section>
    </div>
  );
}
