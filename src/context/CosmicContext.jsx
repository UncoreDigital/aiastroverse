import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDailyHoroscopesForDate } from '../services/dailyHoroscopeService.js';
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
  const [horoscopeData, setHoroscopeData] = useState(() =>
    getDailyHoroscopesForDate(getKolkataDateKey(new Date()))
  );
  const [isLoading] = useState(false);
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

  const localDateKey = useMemo(() => getKolkataDateKey(now), [now]);
  const localDateDisplay = useMemo(() => formatKolkataDisplayDate(now), [now]);

  // Automatically sync local readings whenever the Asia/Kolkata calendar date changes.
  useEffect(() => {
    try {
      setHoroscopeData((prev) => {
        if (prev?.date === localDateKey) return prev;
        return getDailyHoroscopesForDate(localDateKey);
      });
      setError(null);
    } catch (err) {
      setError(
        err?.message || 'Unable to load daily horoscopes for the current IST date.'
      );
    }
  }, [localDateKey]);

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

  const handleRetrySync = useCallback(() => {
    try {
      const current = new Date();
      const dateKey = getKolkataDateKey(current);
      setNow(current);
      setHoroscopeData(getDailyHoroscopesForDate(dateKey));
      setError(null);
    } catch (err) {
      setError(
        err?.message || 'Unable to load daily horoscopes for the current IST date.'
      );
    }
  }, []);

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
      error,
      handleRetrySync,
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
      error,
      handleRetrySync,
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
