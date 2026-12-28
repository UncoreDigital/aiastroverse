import { useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import DailyHoroscopePage from './DailyHoroscopePage.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';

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
      />
    </>
  );
}
