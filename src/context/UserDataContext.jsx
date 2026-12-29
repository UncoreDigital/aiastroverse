import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext.jsx';
import { useCosmic } from './CosmicContext.jsx';
import { supabase } from '../lib/supabase.js';
import {
  deleteBirthProfile,
  deleteCompatibilityReport,
  deleteSavedHoroscope,
  deleteTarotReading,
  fetchBirthProfile,
  fetchCompatibilityReports,
  fetchSavedHoroscopes,
  fetchTarotHistory,
  fetchUserProfile,
  isPersistenceConfigured,
  NOT_CONFIGURED_MESSAGE,
  saveCompatibilityReport,
  saveHoroscopeReading,
  saveTarotReading,
  upsertBirthProfile,
  upsertUserProfile,
} from '../services/cosmicDataService.js';
import {
  deletePalmReading,
  fetchPalmReadings,
  savePalmReading,
} from '../services/palmReadingService.js';
import { loadSavedProfile } from '../services/profileStorage.js';
import { calculateNatalChart } from '../utils/birthChart.js';

const UserDataContext = createContext(null);

export function UserDataProvider({ children }) {
  const { user, email, displayName: authDisplayName, isAuthenticated } = useAuth();
  const { setActiveChart } = useCosmic();

  const userId = user?.id ?? null;
  const persistenceReady = isPersistenceConfigured();

  const [profile, setProfile] = useState(null);
  const [birthProfile, setBirthProfile] = useState(null);
  const [savedHoroscopes, setSavedHoroscopes] = useState([]);
  const [tarotHistory, setTarotHistory] = useState([]);
  const [compatibilityReports, setCompatibilityReports] = useState([]);
  const [palmReadings, setPalmReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dataError, setDataError] = useState(null);
  const [localLegacyProfile, setLocalLegacyProfile] = useState(() =>
    loadSavedProfile()
  );

  const loadAllUserData = useCallback(async () => {
    if (!userId || !isPersistenceConfigured()) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setDataError(null);

    try {
      const [
        profileRes,
        birthRes,
        horoscopesRes,
        tarotRes,
        compatRes,
        palmRes,
      ] = await Promise.all([
        fetchUserProfile(userId),
        fetchBirthProfile(userId),
        fetchSavedHoroscopes(userId),
        fetchTarotHistory(userId),
        fetchCompatibilityReports(userId),
        fetchPalmReadings(userId),
      ]);

      const firstErr =
        profileRes.error ||
        birthRes.error ||
        horoscopesRes.error ||
        tarotRes.error ||
        compatRes.error ||
        palmRes.error;

      if (firstErr) {
        setDataError(firstErr);
      }

      if (profileRes.data) setProfile(profileRes.data);
      if (birthRes.data) {
        setBirthProfile(birthRes.data);
      } else if (!birthRes.error) {
        setBirthProfile(null);
      }
      if (!horoscopesRes.error) setSavedHoroscopes(horoscopesRes.data || []);
      if (!tarotRes.error) setTarotHistory(tarotRes.data || []);
      if (!compatRes.error) setCompatibilityReports(compatRes.data || []);
      if (!palmRes.error) setPalmReadings(palmRes.data || []);
    } catch {
      setDataError('Could not load your saved cosmic data right now.');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setProfile(null);
      setBirthProfile(null);
      setSavedHoroscopes([]);
      setTarotHistory([]);
      setCompatibilityReports([]);
      setPalmReadings([]);
      setIsLoading(false);
      setDataError(null);
      return;
    }

    loadAllUserData();
  }, [isAuthenticated, userId, loadAllUserData]);

  const clearDataError = useCallback(() => {
    setDataError(null);
  }, []);

  const refreshLocalLegacyProfile = useCallback(() => {
    setLocalLegacyProfile(loadSavedProfile());
  }, []);

  const saveDisplayName = useCallback(
    async (newDisplayName) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const trimmed = String(newDisplayName || '').trim();
      const res = await upsertUserProfile({
        userId,
        email,
        displayName: trimmed,
      });

      if (res.error) {
        return { data: null, error: res.error };
      }

      setProfile(res.data);

      // Keep Auth user metadata synchronized when Supabase Auth is active.
      if (supabase?.auth?.updateUser) {
        await supabase.auth.updateUser({
          data: { full_name: trimmed },
        });
      }

      return { data: res.data, error: null };
    },
    [userId, email]
  );

  const saveBirthProfile = useCallback(
    async (birthInput) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await upsertBirthProfile({ userId, birthInput });
      if (res.error) {
        return { data: null, error: res.error };
      }

      setBirthProfile(res.data);
      try {
        setActiveChart(calculateNatalChart(res.data));
      } catch {
        // Leave existing chart untouched if input cannot be computed.
      }
      return { data: res.data, error: null };
    },
    [userId, setActiveChart]
  );

  const removeBirthProfile = useCallback(async () => {
    if (!isPersistenceConfigured()) {
      return { data: false, error: NOT_CONFIGURED_MESSAGE };
    }

    const res = await deleteBirthProfile(userId);
    if (res.error) {
      return { data: false, error: res.error };
    }

    setBirthProfile(null);
    return { data: true, error: null };
  }, [userId]);

  const saveHoroscope = useCallback(
    async ({ signData, readingDate, source }) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const existing = savedHoroscopes.find(
        (item) => item.signId === signData.id && item.readingDate === readingDate
      );
      if (existing) {
        return {
          data: existing,
          error: 'This reading is already saved in your collection.',
          alreadySaved: true,
        };
      }

      const res = await saveHoroscopeReading({
        userId,
        signData,
        readingDate,
        source,
      });

      if (res.error) {
        return { data: null, error: res.error };
      }

      setSavedHoroscopes((prev) => [res.data, ...prev]);
      return { data: res.data, error: null };
    },
    [userId, savedHoroscopes]
  );

  const removeHoroscope = useCallback(
    async (id) => {
      if (!isPersistenceConfigured()) {
        return { data: false, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await deleteSavedHoroscope({ userId, id });
      if (res.error) return { data: false, error: res.error };

      setSavedHoroscopes((prev) => prev.filter((item) => item.id !== id));
      return { data: true, error: null };
    },
    [userId]
  );

  const saveTarot = useCallback(
    async ({ card, drawDate, orientation = 'upright' }) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const existing = tarotHistory.find(
        (item) =>
          item.cardId === card.id &&
          item.drawDate === drawDate &&
          item.orientation === orientation
      );
      if (existing) {
        return {
          data: existing,
          error: 'This tarot draw is already saved in your history.',
          alreadySaved: true,
        };
      }

      const res = await saveTarotReading({
        userId,
        card,
        drawDate,
        orientation,
      });

      if (res.error) return { data: null, error: res.error };

      setTarotHistory((prev) => [res.data, ...prev]);
      return { data: res.data, error: null };
    },
    [userId, tarotHistory]
  );

  const removeTarot = useCallback(
    async (id) => {
      if (!isPersistenceConfigured()) {
        return { data: false, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await deleteTarotReading({ userId, id });
      if (res.error) return { data: false, error: res.error };

      setTarotHistory((prev) => prev.filter((item) => item.id !== id));
      return { data: true, error: null };
    },
    [userId]
  );

  const saveCompatibility = useCallback(
    async (result) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await saveCompatibilityReport({ userId, result });
      if (res.error) return { data: null, error: res.error };

      setCompatibilityReports((prev) => [res.data, ...prev]);
      return { data: res.data, error: null };
    },
    [userId]
  );

  const removeCompatibility = useCallback(
    async (id) => {
      if (!isPersistenceConfigured()) {
        return { data: false, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await deleteCompatibilityReport({ userId, id });
      if (res.error) return { data: false, error: res.error };

      setCompatibilityReports((prev) => prev.filter((item) => item.id !== id));
      return { data: true, error: null };
    },
    [userId]
  );

  const savePalm = useCallback(
    async ({ analysis, imageBlob, saveReadingConsent, savePhotoConsent }) => {
      if (!isPersistenceConfigured()) {
        return { data: null, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await savePalmReading({
        userId,
        analysis,
        imageBlob,
        saveReadingConsent,
        savePhotoConsent,
      });

      if (res.error) return { data: null, error: res.error };

      setPalmReadings((prev) => [res.data, ...prev]);
      return { data: res.data, error: null };
    },
    [userId]
  );

  const removePalm = useCallback(
    async ({ id, imageStoragePath }) => {
      if (!isPersistenceConfigured()) {
        return { data: false, error: NOT_CONFIGURED_MESSAGE };
      }

      const res = await deletePalmReading({ userId, id, imageStoragePath });
      if (res.error) return { data: false, error: res.error };

      setPalmReadings((prev) => prev.filter((item) => item.id !== id));
      return { data: true, error: null, warning: res.warning || null };
    },
    [userId]
  );

  const resolvedDisplayName = profile?.displayName || authDisplayName;

  const savedSunSign = useMemo(() => {
    const source = birthProfile || localLegacyProfile;
    if (!source) return null;
    try {
      const chart = calculateNatalChart(source);
      return {
        sign: chart.bigThree.sun,
        fromAccount: Boolean(birthProfile),
      };
    } catch {
      return null;
    }
  }, [birthProfile, localLegacyProfile]);

  const value = useMemo(
    () => ({
      profile,
      displayName: resolvedDisplayName,
      accountCreatedAt: user?.created_at || profile?.createdAt || null,
      birthProfile,
      savedSunSign,
      localLegacyProfile,
      refreshLocalLegacyProfile,
      savedHoroscopes,
      tarotHistory,
      compatibilityReports,
      palmReadings,
      isLoading,
      isPersistenceConfigured: persistenceReady,
      dataError,
      clearDataError,
      reloadUserData: loadAllUserData,
      saveDisplayName,
      saveBirthProfile,
      removeBirthProfile,
      saveHoroscope,
      removeHoroscope,
      saveTarot,
      removeTarot,
      saveCompatibility,
      removeCompatibility,
      savePalm,
      removePalm,
    }),
    [
      profile,
      resolvedDisplayName,
      user?.created_at,
      birthProfile,
      savedSunSign,
      localLegacyProfile,
      refreshLocalLegacyProfile,
      savedHoroscopes,
      tarotHistory,
      compatibilityReports,
      palmReadings,
      isLoading,
      persistenceReady,
      dataError,
      clearDataError,
      loadAllUserData,
      saveDisplayName,
      saveBirthProfile,
      removeBirthProfile,
      saveHoroscope,
      removeHoroscope,
      saveTarot,
      removeTarot,
      saveCompatibility,
      removeCompatibility,
      savePalm,
      removePalm,
    ]
  );

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const ctx = useContext(UserDataContext);
  if (!ctx) {
    throw new Error('useUserData must be used within a UserDataProvider.');
  }
  return ctx;
}
