import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import PersonalDailyReading from '../components/PersonalDailyReading.jsx';
import DailyHoroscopePage from './DailyHoroscopePage.jsx';
import { buildPersonalisedDailyReading } from '../engine/transits/personalDailyReading.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const ROUTE_TO_PATH = {
  daily: '/horoscope',
  profile: '/birth-chart',
  compatibility: '/compatibility',
  tarot: '/tarot',
  moon: '/moon',
};

export default function HoroscopePage() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const {
    localDateDisplay,
    localDateKey,
    horoscopeData,
    activeChart,
    isLoading,
    error,
    handleRetrySync,
    openShareModal,
  } = useCosmic();

  const personalDailyReading = useMemo(
    () =>
      activeChart
        ? buildPersonalisedDailyReading({
            natalChart: activeChart,
            dateKey: localDateKey,
          })
        : null,
    [activeChart, localDateKey]
  );

  const { savedHoroscopes, saveHoroscope } = useUserData();
  const [savingSignId, setSavingSignId] = useState(null);
  const [saveFeedbackBySign, setSaveFeedbackBySign] = useState({});

  const savedSignIds = useMemo(() => {
    const set = new Set();
    if (!horoscopeData?.date) return set;
    for (const item of savedHoroscopes) {
      if (item.readingDate === horoscopeData.date) {
        set.add(item.signId);
      }
    }
    return set;
  }, [savedHoroscopes, horoscopeData?.date]);

  const handleSaveReading = async (signData) => {
    if (!horoscopeData?.date || savingSignId) return;
    setSavingSignId(signData.id);
    setSaveFeedbackBySign((prev) => ({ ...prev, [signData.id]: '' }));

    const { error: saveErr } = await saveHoroscope({
      signData,
      readingDate: horoscopeData.date,
      source: 'The Cosmic Daily (Transit Engine)',
    });

    setSavingSignId(null);
    setSaveFeedbackBySign((prev) => ({
      ...prev,
      [signData.id]: saveErr || 'Saved to My Cosmic Space.',
    }));
  };

  const handleNavigate = (routeId) => {
    navigate(ROUTE_TO_PATH[routeId] || '/horoscope');
  };

  return (
    <>
      <PageMeta
        title="Daily Horoscope — All 12 Zodiac Signs"
        description="Read transit-calculated daily horoscopes for Aries through Pisces from The Cosmic Daily, plus personalised natal transit readings."
        path="/horoscope"
      />
      <div className="container personal-horoscope-slot">
        {personalDailyReading ? (
          <PersonalDailyReading
            reading={personalDailyReading}
            compact
            showProfileLink
          />
        ) : (
          <div className="personal-promo-strip">
            <p>
              {lang === 'gu' ? (
                <>
                  <strong>તમારી પોતાની જન્મકુંડળી પરથી રીડિંગ જોઈએ છે?</strong>{' '}
                  તમારી જન્મ વિગતો દાખલ કરો અને સામાન્ય રાશિફળથી અલગ વ્યક્તિગત દૈનિક અસરો જુઓ.
                </>
              ) : lang === 'hi' ? (
                <>
                  <strong>अपनी जन्मकुंडली के आधार पर रीडिंग चाहिए?</strong>{' '}
                  अपना जन्म विवरण डालें और सामान्य राशिफल से अलग व्यक्तिगत दैनिक प्रभाव देखें।
                </>
              ) : (
                <>
                  <strong>Want a reading based on your own birth chart?</strong>{' '}
                  Enter your birth details to unlock personalised daily transits
                  distinct from the general Sun-sign horoscopes below.
                </>
              )}
            </p>
            <Link to="/birth-chart" className="secondary-cosmic-btn">
              {t('nav.birthChart')} →
            </Link>
          </div>
        )}
      </div>
      <DailyHoroscopePage
        localDateDisplay={localDateDisplay}
        localDateKey={localDateKey}
        horoscopeData={horoscopeData}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetrySync}
        onNavigate={handleNavigate}
        onOpenShareModal={openShareModal}
        onSaveReading={handleSaveReading}
        savedSignIds={savedSignIds}
        savingSignId={savingSignId}
        saveFeedbackBySign={saveFeedbackBySign}
      />
    </>
  );
}
