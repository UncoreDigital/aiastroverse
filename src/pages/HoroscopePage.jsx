import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import DailyHoroscopePage from './DailyHoroscopePage.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';

const ROUTE_TO_PATH = {
  daily: '/horoscope',
  profile: '/birth-chart',
  compatibility: '/compatibility',
  tarot: '/tarot',
  moon: '/moon',
};

export default function HoroscopePage() {
  const navigate = useNavigate();
  const {
    localDateDisplay,
    localDateKey,
    horoscopeData,
    isLoading,
    isBusy,
    error,
    handleRefresh,
    openShareModal,
  } = useCosmic();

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
      source: 'FreeHoroscopeAPI',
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
        description="Read today's daily horoscopes for Aries through Pisces powered by FreeHoroscopeAPI, with Asia/Kolkata date awareness and shareable portrait cards."
        path="/horoscope"
      />
      <DailyHoroscopePage
        localDateDisplay={localDateDisplay}
        localDateKey={localDateKey}
        horoscopeData={horoscopeData}
        isLoading={isLoading}
        isBusy={isBusy}
        error={error}
        onRetry={handleRefresh}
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
