import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchDailyHoroscopes } from '../services/horoscopeApi.js';
import { loadSavedProfile } from '../services/profileStorage.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import {
  formatKolkataDisplayDate,
  getKolkataDateKey,
  getMsUntilNextKolkataMidnight,
} from '../utils/dateUtils.js';

const CosmicContext = createContext(null);

export function CosmicProvider({ children }) {
  const [now, setNow] = useState(() => new Date());
  const [horoscopeData, setHoroscopeData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [shareModalSignId, setShareModalSignId] = useState(null);

  const [savedProfile, setSavedProfile] = useState(() => loadSavedProfile());
  const [activeChart, setActiveChart] = useState(() => {
    const profile = loadSavedProfile();
    if (!profile) return null;
    try {
      return calculateNatalChart(profile);
    } catch {
      return null;
    }
  });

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

  const openShareModal = useCallback(
    (signId) => {
      const fallbackId = horoscopeData?.readings?.[0]?.id ?? 'aries';
      setShareModalSignId(signId || fallbackId);
    },
    [horoscopeData]
  );

  const closeShareModal = useCallback(() => {
    setShareModalSignId(null);
  }, []);

  const handleProfileSaved = useCallback((profile) => {
    setSavedProfile(profile);
  }, []);

  const handleProfileDeleted = useCallback(() => {
    setSavedProfile(null);
  }, []);

  const value = useMemo(
    () => ({
      now,
      localDateKey,
      localDateDisplay,
      horoscopeData,
      isLoading,
      isRefreshing,
      isBusy: isLoading || isRefreshing,
      error,
      handleRefresh,
      savedProfile,
      activeChart,
      setActiveChart,
      handleProfileSaved,
      handleProfileDeleted,
      shareModalSignId,
      openShareModal,
      closeShareModal,
    }),
    [
      now,
      localDateKey,
      localDateDisplay,
      horoscopeData,
      isLoading,
      isRefreshing,
      error,
      handleRefresh,
      savedProfile,
      activeChart,
      handleProfileSaved,
      handleProfileDeleted,
      shareModalSignId,
      openShareModal,
      closeShareModal,
    ]
  );

  return (
    <CosmicContext.Provider value={value}>{children}</CosmicContext.Provider>
  );
}

export function useCosmic() {
  const ctx = useContext(CosmicContext);
  if (!ctx) {
    throw new Error('useCosmic must be used within a CosmicProvider.');
  }
  return ctx;
}
