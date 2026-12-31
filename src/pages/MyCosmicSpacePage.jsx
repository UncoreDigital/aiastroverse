import { useMemo } from 'react';
import PageMeta from '../components/PageMeta.jsx';
import PersonalDailyReading from '../components/PersonalDailyReading.jsx';
import WelcomeSection from '../components/dashboard/WelcomeSection.jsx';
import ProfileSection from '../components/dashboard/ProfileSection.jsx';
import BirthChartSection from '../components/dashboard/BirthChartSection.jsx';
import SavedHoroscopesSection from '../components/dashboard/SavedHoroscopesSection.jsx';
import TarotHistorySection from '../components/dashboard/TarotHistorySection.jsx';
import CompatibilityReportsSection from '../components/dashboard/CompatibilityReportsSection.jsx';
import PalmHistorySection from '../components/dashboard/PalmHistorySection.jsx';
import AccountSettingsSection from '../components/dashboard/AccountSettingsSection.jsx';
import { buildPersonalisedDailyReading } from '../engine/transits/personalDailyReading.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import { buildFullVedicKundli } from '../vedic/index.js';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';

export default function MyCosmicSpacePage() {
  const { email, signOut } = useAuth();
  const { localDateKey, activeChart } = useCosmic();
  const {
    displayName,
    accountCreatedAt,
    birthProfile,
    savedSunSign,
    localLegacyProfile,
    savedHoroscopes,
    tarotHistory,
    compatibilityReports,
    palmReadings,
    isLoading,
    isPersistenceConfigured,
    dataError,
    saveDisplayName,
    saveBirthProfile,
    removeBirthProfile,
    removeHoroscope,
    removeTarot,
    removeCompatibility,
    removePalm,
  } = useUserData();

  const personalDailyReading = useMemo(() => {
    const chart =
      activeChart ||
      (birthProfile
        ? (() => {
            try {
              return calculateNatalChart(birthProfile);
            } catch {
              return null;
            }
          })()
        : null);
    if (!chart) return null;
    return buildPersonalisedDailyReading({ natalChart: chart, dateKey: localDateKey });
  }, [activeChart, birthProfile, localDateKey]);

  const vedicSummary = useMemo(() => {
    const src = birthProfile || localLegacyProfile;
    if (!src?.dateOfBirth || typeof src?.lat !== 'number') return null;
    try {
      return buildFullVedicKundli(src, localDateKey);
    } catch {
      return null;
    }
  }, [birthProfile, localLegacyProfile, localDateKey]);

  return (
    <div className="feature-page container cosmic-space-page">
      <PageMeta
        title="My Cosmic Space"
        description="Your personal astrology dashboard for profile settings, birth chart details, saved horoscopes, tarot history, and compatibility reports."
        path="/my-cosmic-space"
      />

      <WelcomeSection
        displayName={displayName}
        email={email}
        savedSunSign={savedSunSign}
        isPersistenceConfigured={isPersistenceConfigured}
        counts={{
          horoscopes: savedHoroscopes.length,
          tarot: tarotHistory.length,
          compatibility: compatibilityReports.length,
          palm: palmReadings.length,
        }}
      />

      {vedicSummary && !isLoading && (
        <section className="insight-card" style={{ marginBottom: '1.25rem' }} aria-label="Vedic summary">
          <div className="vedic-head-row">
            <div>
              <p className="page-eyebrow">Vedic Astrology (Primary · Lahiri)</p>
              <h2 className="insight-title">
                {vedicSummary.d1.janmaRashi
                  ? `Janma Rashi: ${vedicSummary.d1.janmaRashi.sanskrit}`
                  : 'Vedic Kundli Ready'}
                {vedicSummary.d1.lagna
                  ? ` · Lagna: ${vedicSummary.d1.lagna.rashiSanskrit}`
                  : ''}
              </h2>
              <p className="space-muted-note">
                {vedicSummary.dasha?.available && vedicSummary.dasha.currentMahadasha
                  ? `Running ${vedicSummary.dasha.currentMahadasha.lordName} Mahadasha${
                      vedicSummary.dasha.currentAntardasha
                        ? ` / ${vedicSummary.dasha.currentAntardasha.lordName} Antardasha`
                        : ''
                    }`
                  : 'Open Vedic Kundli for D1, D9, Dasha & Gochar.'}
                {vedicSummary.gochar?.sadeSati?.active === true
                  ? ` · Sade Sati: ${vedicSummary.gochar.sadeSati.phase}`
                  : vedicSummary.gochar?.sadeSati?.active === null
                  ? ' · Sade Sati: Uncertain'
                  : ''}
              </p>
            </div>
            <Link to="/vedic" className="secondary-cosmic-btn">
              Open Vedic Kundli →
            </Link>
          </div>
        </section>
      )}

      {personalDailyReading && !isLoading && (
        <div style={{ marginBottom: '1.5rem' }}>
          <PersonalDailyReading
            reading={personalDailyReading}
            compact
            showProfileLink
          />
        </div>
      )}

      {dataError && (
        <div className="refresh-error-banner space-global-error" role="alert">
          <p>{dataError}</p>
        </div>
      )}

      {isLoading ? (
        <div className="space-loading-card" role="status" aria-busy="true">
          <span className="celestial-spinner" aria-hidden="true">
            <span className="spinner-ring" />
            <span className="spinner-core">✦</span>
          </span>
          <p>Loading your saved cosmic space…</p>
        </div>
      ) : (
        <div className="space-sections-grid">
          <ProfileSection
            displayName={displayName}
            email={email}
            accountCreatedAt={accountCreatedAt}
            isPersistenceConfigured={isPersistenceConfigured}
            onSaveDisplayName={saveDisplayName}
          />

          <AccountSettingsSection email={email} onSignOut={signOut} />

          <BirthChartSection
            birthProfile={birthProfile}
            localLegacyProfile={localLegacyProfile}
            isPersistenceConfigured={isPersistenceConfigured}
            onSaveBirthProfile={saveBirthProfile}
            onDeleteBirthProfile={removeBirthProfile}
          />

          <SavedHoroscopesSection
            items={savedHoroscopes}
            isPersistenceConfigured={isPersistenceConfigured}
            onDelete={removeHoroscope}
          />

          <TarotHistorySection
            items={tarotHistory}
            isPersistenceConfigured={isPersistenceConfigured}
            onDelete={removeTarot}
          />

          <CompatibilityReportsSection
            items={compatibilityReports}
            isPersistenceConfigured={isPersistenceConfigured}
            onDelete={removeCompatibility}
          />

          <PalmHistorySection
            items={palmReadings}
            isPersistenceConfigured={isPersistenceConfigured}
            onDelete={removePalm}
          />
        </div>
      )}
    </div>
  );
}
