import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import HoroscopeGrid from './components/HoroscopeGrid.jsx';
import LoadingState from './components/LoadingState.jsx';
import ErrorState from './components/ErrorState.jsx';
import Footer from './components/Footer.jsx';
import { fetchDailyHoroscopes } from './services/horoscopeApi.js';
import {
  formatKolkataDisplayDate,
  getKolkataDateKey,
  getMsUntilNextKolkataMidnight,
} from './utils/dateUtils.js';
import './App.css';

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [horoscopeData, setHoroscopeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);
  const hasLoadedDataRef = useRef(false);

  const localDateKey = useMemo(() => getKolkataDateKey(now), [now]);
  const localDateDisplay = useMemo(() => formatKolkataDisplayDate(now), [now]);

  // Keep the displayed Indian calendar date accurate across midnight IST and wake-from-sleep.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setNow(new Date());
    }, getMsUntilNextKolkataMidnight(now));

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const current = new Date();
        if (getKolkataDateKey(current) !== localDateKey) {
          setNow(current);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, [now, localDateKey]);

  const loadHoroscopes = useCallback(async ({ fresh = false } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (hasLoadedDataRef.current) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const result = await fetchDailyHoroscopes({
        signal: controller.signal,
        fresh,
      });

      if (controller.signal.aborted) return;

      hasLoadedDataRef.current = true;
      setHoroscopeData(result);
      setError(null);
      setNow(new Date());
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      setError(
        err?.message ||
          'Unable to load daily horoscopes right now. Please try again.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadHoroscopes({ fresh: false });

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [loadHoroscopes]);

  const handleRefresh = useCallback(() => {
    loadHoroscopes({ fresh: true });
  }, [loadHoroscopes]);

  const isBusy = isLoading || isRefreshing;

  return (
    <div className="app-shell">
      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />

      <Header onRefresh={handleRefresh} isRefreshing={isBusy} />

      <main className="main-content">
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
                onClick={handleRefresh}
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
            onRetry={handleRefresh}
            isRetrying={isBusy}
          />
        ) : horoscopeData ? (
          <HoroscopeGrid
            readings={horoscopeData.readings}
            apiDate={horoscopeData.date}
            localDateKey={localDateKey}
            missingSigns={horoscopeData.missingSigns}
          />
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
