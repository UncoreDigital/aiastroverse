import PageMeta from '../components/PageMeta.jsx';
import WelcomeSection from '../components/dashboard/WelcomeSection.jsx';
import ProfileSection from '../components/dashboard/ProfileSection.jsx';
import BirthChartSection from '../components/dashboard/BirthChartSection.jsx';
import SavedHoroscopesSection from '../components/dashboard/SavedHoroscopesSection.jsx';
import TarotHistorySection from '../components/dashboard/TarotHistorySection.jsx';
import CompatibilityReportsSection from '../components/dashboard/CompatibilityReportsSection.jsx';
import PalmHistorySection from '../components/dashboard/PalmHistorySection.jsx';
import AccountSettingsSection from '../components/dashboard/AccountSettingsSection.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';

export default function MyCosmicSpacePage() {
  const { email, signOut } = useAuth();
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
