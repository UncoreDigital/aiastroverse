import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';
import PalmHeroVisual from '../components/palm/PalmHeroVisual.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { getMoonPhaseDetails } from '../utils/moonCalculations.js';
import { getDailyTarotCard } from '../utils/tarotSelection.js';
import { localizeMoonPhase } from '../i18n/readings/calendarTranslations.js';
import { getSignLabel } from '../i18n/readings/zodiacLabels.js';

function getFirstName(name) {
  if (!name) return '';
  const part = String(name).trim().split(/\s+/)[0] || '';
  if (part.includes('@')) return '';
  return part;
}

export default function HomePage() {
  const { displayName } = useAuth();
  const { now, localDateDisplay, localDateKey, activeChart } = useCosmic();
  const { savedHoroscopes, tarotHistory, compatibilityReports, palmReadings } =
    useUserData();
  const { lang, t } = useLanguage();

  const moonTodayRaw = useMemo(() => getMoonPhaseDetails(now), [now]);
  const moonTodayName = localizeMoonPhase(moonTodayRaw.phaseInfo, lang).name;
  const tarotTodayRaw = useMemo(() => getDailyTarotCard(now), [now]);
  const [tarotLocalized, setTarotLocalized] = useState(null);

  useEffect(() => {
    if (lang === 'en') {
      setTarotLocalized(null);
      return undefined;
    }
    let cancelled = false;
    import('../i18n/readings/tarotTranslations.js')
      .then((mod) => {
        if (!cancelled) {
          setTarotLocalized(mod.localizeTarotCard(tarotTodayRaw.card, lang));
        }
      })
      .catch(() => {
        if (!cancelled) setTarotLocalized(null);
      });
    return () => {
      cancelled = true;
    };
  }, [lang, tarotTodayRaw.card]);

  const tarotTodayCard =
    lang === 'en' ? tarotTodayRaw.card : tarotLocalized || tarotTodayRaw.card;
  const firstName = getFirstName(displayName);
  const totalSaved =
    savedHoroscopes.length +
    tarotHistory.length +
    compatibilityReports.length +
    palmReadings.length;

  const quickAccess = [
    { to: '/vedic', label: t('nav.vedic'), sub: t('home.vedicSub'), icon: 'ॐ' },
    { to: '/horoscope', label: t('nav.dailyHoroscope'), sub: t('home.horoscopeSub'), icon: '✦' },
    { to: '/compatibility', label: t('nav.compatibility'), sub: t('home.compatSub'), icon: '∞' },
    { to: '/cosmic-calendar', label: t('nav.cosmicCalendar'), sub: t('home.calendarSub'), icon: '◷' },
  ];

  return (
    <div className="app-dashboard container">
      <PageMeta
        title="The Cosmic Daily — Home"
        description="Your personal Palm Reader and daily astrology dashboard."
        path="/"
      />

      {/* Compact App Greeting */}
      <div className="dash-greeting">
        <div>
          <h1 className="dash-title">
            {firstName ? t('home.welcomeNamed', { name: firstName }) : t('home.welcome')}
          </h1>
          <p className="dash-date">
            <time dateTime={localDateKey || undefined}>{localDateDisplay}</time>
            {` · ${t('common.ist')}`}
          </p>
        </div>
        <Link to="/my-cosmic-space" className="dash-saved-pill">
          {totalSaved > 0 ? t('home.savedCount', { count: totalSaved }) : t('home.mySpace')}
        </Link>
      </div>

      {/* Primary Feature: Palm Reader Spotlight */}
      <section className="dash-palm-card" aria-labelledby="palm-spotlight-heading">
        <div className="dash-palm-copy">
          <span className="dash-badge">{t('home.featuredBadge')}</span>
          <h2 id="palm-spotlight-heading" className="dash-palm-title">
            {t('home.palmTitle')}
          </h2>
          <p className="dash-palm-desc">{t('home.palmDesc')}</p>
          <Link to="/palm-reading" className="primary-cosmic-btn dash-palm-cta">
            {t('home.palmCta')}
          </Link>
        </div>
        <div className="dash-palm-art" aria-hidden="true">
          <PalmHeroVisual />
        </div>
      </section>

      {/* Today at a Glance */}
      <section className="dash-section" aria-label="Today's highlights">
        <div className="dash-today-grid">
          <Link to="/moon" className="dash-today-tile">
            <MoonVisual
              illumination={moonTodayRaw.illumination}
              waxing={moonTodayRaw.waxing}
              size={44}
            />
            <div className="dash-tile-copy">
              <span className="dash-tile-label">{t('home.moonPhase')}</span>
              <strong>{moonTodayName}</strong>
              <small>{t('home.litPercent', { pct: moonTodayRaw.illuminationPercent.toFixed(0) })}</small>
            </div>
          </Link>

          <Link to="/tarot" className="dash-today-tile">
            <span className="dash-tile-glyph" aria-hidden="true">✦</span>
            <div className="dash-tile-copy">
              <span className="dash-tile-label">{t('home.dailyTarot')}</span>
              <strong>{tarotTodayCard.name}</strong>
              <small>{tarotTodayCard.keywords.slice(0, 2).join(' · ')}</small>
            </div>
          </Link>
        </div>
      </section>

      {/* Quick Access Tools */}
      <section className="dash-section" aria-labelledby="dash-tools-heading">
        <div className="dash-section-head">
          <h2 id="dash-tools-heading" className="dash-section-title">
            {t('home.quickAccess')}
          </h2>
          <Link to="/explore" className="dash-see-all">
            {t('home.seeAll')}
          </Link>
        </div>

        <div className="dash-quick-grid">
          {quickAccess.map((item) => (
            <Link key={item.to} to={item.to} className="dash-quick-tile">
              <span className="dash-quick-icon" aria-hidden="true">
                {item.icon}
              </span>
              <strong>{item.label}</strong>
              <small>{item.sub}</small>
            </Link>
          ))}
        </div>
      </section>

      {/* Personal Tools */}
      <section className="dash-section" aria-label="Personal tools">
        <div className="dash-list-card">
          <Link to="/birth-chart" className="dash-list-row">
            <span className="dash-list-icon" aria-hidden="true">☉</span>
            <div className="dash-list-body">
              <strong>{t('home.westernProfileTitle')}</strong>
              <small>
                {activeChart
                  ? t('home.westernProfileActive', { sign: getSignLabel(activeChart.bigThree.sun.signId, lang) })
                  : t('home.westernProfileSub')}
              </small>
            </div>
            <span className="companion-arrow" aria-hidden="true">›</span>
          </Link>

          <Link to="/my-cosmic-space" className="dash-list-row">
            <span className="dash-list-icon" aria-hidden="true">◇</span>
            <div className="dash-list-body">
              <strong>{t('home.spaceRowTitle')}</strong>
              <small>{t('home.spaceRowSub')}</small>
            </div>
            <span className="companion-arrow" aria-hidden="true">›</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
