import { Link } from 'react-router-dom';
import ZodiacGlyph from '../ZodiacGlyph.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function WelcomeSection({
  displayName,
  email,
  savedSunSign,
  counts,
  isPersistenceConfigured,
}) {
  const { t } = useLanguage();
  return (
    <section className="space-welcome-card" aria-labelledby="cosmic-space-heading">
      <div className="space-welcome-top">
        <div className="space-welcome-copy">
          <div className="hero-ornament auth-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✦</span>
            <span className="ornament-line" />
          </div>
          <p className="page-eyebrow">{t('space.eyebrow')}</p>
          <h1 id="cosmic-space-heading" className="page-title space-title">
            {t('space.welcomeBack')}{displayName ? `, ${displayName}` : ''}
          </h1>
          <p className="space-welcome-email">{email}</p>
          <p className="space-welcome-message">
            {t('space.message')}
          </p>
        </div>

        {savedSunSign?.sign && (
          <div className="space-sign-badge">
            <div className="glyph-medallion glyph-medallion-lg">
              <ZodiacGlyph
                id={savedSunSign.sign.signId}
                name={savedSunSign.sign.signName}
                className="zodiac-glyph"
              />
            </div>
            <span className="space-sign-label">{t('dashExtra.sunSignLabel')}</span>
            <strong>{savedSunSign.sign.signName}</strong>
            <span className="space-sign-source">
              {savedSunSign.fromAccount ? t('dashExtra.fromAccount') : t('dashExtra.fromLocal')}
            </span>
          </div>
        )}
      </div>

      {!isPersistenceConfigured && (
        <div className="space-notice-banner" role="status">
          {t('dash.pendingBanner')}
        </div>
      )}

      <div className="space-stats-row space-stats-four">
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.horoscopes}</span>
          <span className="space-stat-label">{t('dash.savedHoroscopes')}</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.tarot}</span>
          <span className="space-stat-label">{t('dash.tarotReadings')}</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.compatibility}</span>
          <span className="space-stat-label">{t('dash.compatReports')}</span>
        </div>
        <div className="space-stat-tile">
          <span className="space-stat-value">{counts.palm ?? 0}</span>
          <span className="space-stat-label">{t('dash.palmReadings')}</span>
        </div>
      </div>

      <div className="space-shortcuts" aria-label="Quick astrology shortcuts">
        <Link to="/horoscope" className="secondary-cosmic-btn">
          {t('nav.horoscope')}
        </Link>
        <Link to="/birth-chart" className="secondary-cosmic-btn">
          {t('nav.birthChart')}
        </Link>
        <Link to="/palm-reading" className="secondary-cosmic-btn">
          {t('nav.palmReader')}
        </Link>
        <Link to="/tarot" className="secondary-cosmic-btn">
          {t('nav.tarot')}
        </Link>
        <Link to="/compatibility" className="secondary-cosmic-btn">
          {t('nav.compatibility')}
        </Link>
        <Link to="/moon" className="secondary-cosmic-btn">
          {t('nav.moonCalendar')}
        </Link>
      </div>
    </section>
  );
}
