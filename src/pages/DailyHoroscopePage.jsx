import Hero from '../components/Hero.jsx';
import HoroscopeGrid from '../components/HoroscopeGrid.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import FeatureHighlights from '../components/FeatureHighlights.jsx';

export default function DailyHoroscopePage({
  localDateDisplay,
  localDateKey,
  horoscopeData,
  isLoading,
  isBusy,
  error,
  onRetry,
  onNavigate,
  onOpenShareModal,
  onSaveReading,
  savedSignIds,
  savingSignId,
  saveFeedbackBySign,
}) {
  return (
    <>
      <Hero
        localDateDisplay={localDateDisplay}
        localDateKey={localDateKey}
        apiReadingDate={horoscopeData?.date ?? null}
      />

      {error && horoscopeData && (
        <div className="container refresh-error-wrap">
          <div className="refresh-error-banner" role="alert">
            <p>
              Could not refresh readings: {error} Showing the last loaded
              readings.
            </p>
            <button
              type="button"
              className="refresh-error-retry"
              onClick={onRetry}
              disabled={isBusy}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {isLoading && !horoscopeData ? (
        <LoadingState />
      ) : error && !horoscopeData ? (
        <ErrorState
          message={error}
          onRetry={onRetry}
          isRetrying={isBusy}
        />
      ) : horoscopeData ? (
        <HoroscopeGrid
          readings={horoscopeData.readings}
          apiDate={horoscopeData.date}
          localDateKey={localDateKey}
          missingSigns={horoscopeData.missingSigns}
          onShareCard={onOpenShareModal}
          onSaveReading={onSaveReading}
          savedSignIds={savedSignIds}
          savingSignId={savingSignId}
          saveFeedbackBySign={saveFeedbackBySign}
        />
      ) : null}

      <FeatureHighlights
        onNavigate={onNavigate}
        onOpenShareModal={() => onOpenShareModal(horoscopeData?.readings?.[0]?.id)}
        canShareHoroscope={Boolean(horoscopeData?.readings?.length)}
      />
    </>
  );
}
