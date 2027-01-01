import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  WORLD_COUNTRIES,
  findCityEntry,
  findCityMatches,
} from '../data/worldCities.js';
import LocationPicker from '../components/LocationPicker.jsx';
import { HOUSE_THEMES } from '../data/birthChartInterpretations.js';
import { lookupTimezoneFromCoords } from '../utils/timezoneUtils.js';
import {
  calculateNatalChart,
  validateBirthInput,
} from '../utils/birthChart.js';
import { buildPersonalizedReport } from '../utils/natalChartReport.js';
import { buildPersonalisedDailyReading } from '../engine/transits/personalDailyReading.js';
import {
  deleteSavedProfile,
  saveProfileLocally,
} from '../services/profileStorage.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import NatalChartWheel from '../components/NatalChartWheel.jsx';
import PersonalDailyReading from '../components/PersonalDailyReading.jsx';
import ZodiacGlyph from '../components/ZodiacGlyph.jsx';
import StructuredReadingSection from '../components/StructuredReadingSection.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { localizeNatalReport } from '../i18n/readings/westernTranslations.js';
import {
  getElementLabel,
  getModalityLabel,
  getPlanetLabel,
  getSignLabel,
} from '../i18n/readings/zodiacLabels.js';

export default function BirthChartPage() {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const {
    localDateKey,
    horoscopeData,
    savedProfile,
    activeChart,
    setActiveChart: onChartReady,
    handleProfileSaved: onProfileSaved,
    handleProfileDeleted: onProfileDeleted,
  } = useCosmic();
  const {
    birthProfile: accountBirthProfile,
    isPersistenceConfigured,
    saveBirthProfile: saveAccountBirthProfile,
    refreshLocalLegacyProfile,
  } = useUserData();
  const [savingToAccount, setSavingToAccount] = useState(false);
  const [name, setName] = useState(savedProfile?.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(savedProfile?.dateOfBirth || '');
  const [timeOfBirth, setTimeOfBirth] = useState(
    savedProfile?.timeUnknown ? '' : savedProfile?.timeOfBirth || ''
  );
  const [timeUnknown, setTimeUnknown] = useState(Boolean(savedProfile?.timeUnknown));
  const [country, setCountry] = useState(savedProfile?.country || 'India');
  const [cityQuery, setCityQuery] = useState(savedProfile?.city || '');
  const [selectedCity, setSelectedCity] = useState(() => {
    if (!savedProfile) return null;
    if (savedProfile.customCoords) return null;
    return findCityEntry(savedProfile.city, savedProfile.country, savedProfile.state);
  });
  const [useCustomCoords, setUseCustomCoords] = useState(
    Boolean(savedProfile?.customCoords)
  );
  const [customCity, setCustomCity] = useState(savedProfile?.city || '');
  const [customCountry, setCustomCountry] = useState(savedProfile?.country || '');
  const [customLat, setCustomLat] = useState(
    savedProfile?.customCoords ? String(savedProfile.lat) : ''
  );
  const [customLon, setCustomLon] = useState(
    savedProfile?.customCoords ? String(savedProfile.lon) : ''
  );
  const [saveConsent, setSaveConsent] = useState(false);

  const [formErrors, setFormErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [lastSubmittedInput, setLastSubmittedInput] = useState(null);

  const rawReport = useMemo(
    () => (activeChart ? buildPersonalizedReport(activeChart) : null),
    [activeChart]
  );
  const report = useMemo(
    () => (activeChart && rawReport ? localizeNatalReport(activeChart, rawReport, lang) : null),
    [activeChart, rawReport, lang]
  );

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

  const matchingDailyHoroscope = useMemo(() => {
    if (!activeChart || !horoscopeData?.readings) return null;
    return (
      horoscopeData.readings.find(
        (item) => item.id === activeChart.bigThree.sun.signId
      ) || null
    );
  }, [activeChart, horoscopeData]);

  const handleCitySelect = (entry) => {
    setSelectedCity(entry);
    setCityQuery(entry.city);
    setCountry(entry.country);
    setFormErrors((prev) => ({ ...prev, city: undefined, location: undefined }));
  };

  const resolveInput = () => {
    if (useCustomCoords) {
      const parsedLat = Number(customLat);
      const parsedLon = Number(customLon);
      let timeZone = '';
      if (
        customLat.trim() !== '' &&
        customLon.trim() !== '' &&
        Number.isFinite(parsedLat) &&
        Number.isFinite(parsedLon) &&
        parsedLat >= -90 &&
        parsedLat <= 90 &&
        parsedLon >= -180 &&
        parsedLon <= 180
      ) {
        timeZone = lookupTimezoneFromCoords(parsedLat, parsedLon);
      }

      return {
        name,
        dateOfBirth,
        timeOfBirth,
        timeUnknown,
        city: customCity,
        country: customCountry,
        lat: customLat.trim() === '' ? NaN : parsedLat,
        lon: customLon.trim() === '' ? NaN : parsedLon,
        timeZone,
        customCoords: true,
      };
    }

    const exactMatches = selectedCity ? [selectedCity] : findCityMatches(cityQuery, country);
    if (!selectedCity && exactMatches.length > 1) {
      const states = exactMatches.map((m) => m.state).filter(Boolean).join(', ');
      throw new Error(
        `Multiple cities named "${cityQuery.trim()}" exist in ${country} (${states}). Please select the exact city and state from the list.`
      );
    }
    const matched = exactMatches[0] || findCityEntry(cityQuery, country);
    return {
      name,
      dateOfBirth,
      timeOfBirth,
      timeUnknown,
      city: matched?.city || cityQuery,
      district: matched?.district || '',
      taluka: matched?.taluka || '',
      state: matched?.state || '',
      country: matched?.country || country,
      lat: matched?.lat,
      lon: matched?.lon,
      timeZone: matched?.tz || '',
      coordQuality: matched?.coordQuality || '',
      customCoords: false,
    };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setStatusMessage('');

    let resolved;
    try {
      resolved = resolveInput();
    } catch (err) {
      setFormErrors({ location: err.message });
      return;
    }

    const errors = validateBirthInput(resolved);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const chart = calculateNatalChart(resolved);
      setFormErrors({});
      setLastSubmittedInput(resolved);
      onChartReady(chart);

      if (saveConsent) {
        const stored = saveProfileLocally(resolved);
        onProfileSaved(stored);
        setStatusMessage(
          'Your Cosmic Profile has been calculated and saved locally in this browser.'
        );
      } else {
        setStatusMessage(
          'Calculated for this session only — nothing was saved to your device.'
        );
      }
    } catch (err) {
      setFormErrors({ general: err?.message || 'Could not calculate natal chart.' });
    }
  };

  const handleSaveCurrentProfile = () => {
    const source = lastSubmittedInput || (savedProfile ? savedProfile : null);
    if (!source) return;
    try {
      const stored = saveProfileLocally(source);
      onProfileSaved(stored);
      refreshLocalLegacyProfile();
      setSaveConsent(true);
      setStatusMessage(
        'Saved locally in this browser only. You can delete it anytime.'
      );
    } catch (err) {
      setStatusMessage(err?.message || 'Could not save profile locally.');
    }
  };

  const handleSaveToAccount = async () => {
    const source = lastSubmittedInput || (activeChart ? {
      name: activeChart.meta.name,
      dateOfBirth: activeChart.meta.dateOfBirth,
      timeOfBirth: activeChart.meta.timeOfBirth || '',
      timeUnknown: activeChart.meta.timeUnknown,
      city: activeChart.meta.city,
      country: activeChart.meta.country,
      lat: activeChart.meta.lat,
      lon: activeChart.meta.lon,
      timeZone: activeChart.meta.timeZone,
      customCoords: useCustomCoords,
    } : null);
    if (!source || savingToAccount) return;

    setSavingToAccount(true);
    setStatusMessage('');
    const { error: saveErr } = await saveAccountBirthProfile(source);
    setSavingToAccount(false);

    setStatusMessage(
      saveErr ||
        (accountBirthProfile
          ? 'Updated your saved birth profile in My Cosmic Space.'
          : 'Saved your birth profile to My Cosmic Space.')
    );
  };

  const handleLoadAccountProfile = () => {
    if (!accountBirthProfile) return;
    try {
      const chart = calculateNatalChart(accountBirthProfile);
      setName(accountBirthProfile.name || '');
      setDateOfBirth(accountBirthProfile.dateOfBirth || '');
      setTimeOfBirth(accountBirthProfile.timeUnknown ? '' : accountBirthProfile.timeOfBirth || '');
      setTimeUnknown(Boolean(accountBirthProfile.timeUnknown));
      setCountry(accountBirthProfile.country || 'India');
      setCityQuery(accountBirthProfile.city || '');
      setUseCustomCoords(Boolean(accountBirthProfile.customCoords));
      setCustomCity(accountBirthProfile.city || '');
      setCustomCountry(accountBirthProfile.country || '');
      setCustomLat(accountBirthProfile.customCoords ? String(accountBirthProfile.lat) : '');
      setCustomLon(accountBirthProfile.customCoords ? String(accountBirthProfile.lon) : '');
      setSelectedCity(
        accountBirthProfile.customCoords
          ? null
          : findCityEntry(
              accountBirthProfile.city,
              accountBirthProfile.country,
              accountBirthProfile.state
            )
      );
      setLastSubmittedInput(accountBirthProfile);
      onChartReady(chart);
      setStatusMessage('Loaded your saved account birth profile.');
    } catch {
      setStatusMessage('Could not calculate chart from your saved account profile.');
    }
  };

  const handleDeleteProfile = () => {
    deleteSavedProfile();
    onProfileDeleted();
    refreshLocalLegacyProfile();
    setSaveConsent(false);
    setStatusMessage('Your locally saved profile has been deleted from this browser.');
  };

  return (
    <div className="feature-page container">
      <PageMeta
        title="My Cosmic Profile — Natal Birth Chart"
        description="Calculate your tropical natal birth chart with real planetary placements, Big Three, Whole Sign Houses, aspects, and live transits privately in your browser."
        path="/birth-chart"
      />
      <section className="page-hero" aria-labelledby="profile-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">{t('birthChart.eyebrow')}</p>
        <h1 id="profile-heading" className="page-title">
          {t('birthChart.title')}
        </h1>
        <p className="page-subtitle">
          {t('birthChart.subtitle')}
        </p>
      </section>

      <section className="profile-form-card" aria-labelledby="birth-form-title">
        <div className="profile-form-header">
          <div>
            <h2 id="birth-form-title" className="section-title">
              {t('birthChart.birthDetails')}
            </h2>
            <p className="profile-privacy-note">
              {t('birthChart.privacyNote')}
            </p>
          </div>

          {savedProfile && (
            <button
              type="button"
              className="secondary-cosmic-btn danger-btn"
              onClick={handleDeleteProfile}
            >
              Delete Saved Profile
            </button>
          )}
        </div>

        <form className="birth-form" onSubmit={handleSubmit} noValidate>
          <div className="birth-form-grid">
            <div className="form-group">
              <label htmlFor="birth-name" className="field-label">
                {t('forms.nameOptional')}
              </label>
              <input
                id="birth-name"
                type="text"
                className="cosmic-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav"
                autoComplete="given-name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="birth-date" className="field-label">
                {t('forms.dobRequired')}
              </label>
              <input
                id="birth-date"
                type="date"
                className="cosmic-input"
                value={dateOfBirth}
                min="1800-01-01"
                max="2100-12-31"
                onChange={(e) => setDateOfBirth(e.target.value)}
                required
              />
              {formErrors.dateOfBirth && (
                <p className="field-error" role="alert">
                  {formErrors.dateOfBirth}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="birth-time" className="field-label">
                {t('forms.tob')}
              </label>
              <input
                id="birth-time"
                type="time"
                className="cosmic-input"
                value={timeOfBirth}
                disabled={timeUnknown}
                onChange={(e) => setTimeOfBirth(e.target.value)}
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={timeUnknown}
                  onChange={(e) => {
                    setTimeUnknown(e.target.checked);
                    if (e.target.checked) {
                      setFormErrors((prev) => ({ ...prev, timeOfBirth: undefined }));
                    }
                  }}
                />
                <span>{t('forms.timeUnknownFull')}</span>
              </label>
              {formErrors.timeOfBirth && (
                <p className="field-error" role="alert">
                  {formErrors.timeOfBirth}
                </p>
              )}
            </div>
          </div>

          <div className="accuracy-explainer">
            {lang === 'gu'
              ? 'ચોક્કસ જન્મ સમય અને સ્થળ પરથી લગ્ન રાશિ અને ભાવ નક્કી થાય છે. સમય વગર અંદાજ લગાવ્યા વિના તે ભાગ છોડી દેવામાં આવે છે.'
              : lang === 'hi'
              ? 'सटीक जन्म समय और स्थान से लग्न और भाव तय होते हैं। समय न होने पर अंदाज़ा लगाए बिना उन्हें छोड़ दिया जाता है।'
              : 'Exact birth time & place determine your Rising sign and houses. Without a birth time, Rising and houses are omitted rather than guessed.'}
          </div>

          <div className="location-mode-toggle">
            <button
              type="button"
              className={`filter-tab ${!useCustomCoords ? 'is-active' : ''}`}
              onClick={() => {
                setUseCustomCoords(false);
                setFormErrors((prev) => ({ ...prev, location: undefined }));
              }}
            >
              {lang === 'gu' ? 'શહેર શોધો (ઓફલાઇન)' : lang === 'hi' ? 'शहर खोजें (ऑफ़लाइन)' : 'Search Built-in Cities (Offline)'}
            </button>
            <button
              type="button"
              className={`filter-tab ${useCustomCoords ? 'is-active' : ''}`}
              onClick={() => {
                setUseCustomCoords(true);
                setFormErrors((prev) => ({ ...prev, location: undefined }));
              }}
            >
              {t('forms.manualCoordsToggle')}
            </button>
          </div>

          {!useCustomCoords ? (
            <div className="birth-form-grid location-grid">
              <div className="form-group">
                <label htmlFor="birth-country" className="field-label">
                  {t('forms.countryRequired')}
                </label>
                <select
                  id="birth-country"
                  className="cosmic-select"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    setSelectedCity(null);
                    setCityQuery('');
                  }}
                >
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {formErrors.country && (
                  <p className="field-error" role="alert">
                    {formErrors.country}
                  </p>
                )}
              </div>

              <div className="form-group city-search-group">
                <LocationPicker
                  inputId="birth-city"
                  label={t('forms.birthplaceRequired')}
                  country={country}
                  query={cityQuery}
                  selectedLocation={selectedCity}
                  error={formErrors.city}
                  listboxLabel="Location suggestions"
                  maxResults={24}
                  onQueryChange={(val) => {
                    setCityQuery(val);
                    setSelectedCity(null);
                  }}
                  onSelect={handleCitySelect}
                />
              </div>
            </div>
          ) : (
            <div className="birth-form-grid">
              <div className="form-group">
                <label htmlFor="custom-city" className="field-label">
                  {t('forms.city')}
                </label>
                <input
                  id="custom-city"
                  type="text"
                  className="cosmic-input"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="City or town"
                />
              </div>
              <div className="form-group">
                <label htmlFor="custom-country" className="field-label">
                  {t('forms.countryRequired')}
                </label>
                <input
                  id="custom-country"
                  type="text"
                  className="cosmic-input"
                  value={customCountry}
                  onChange={(e) => setCustomCountry(e.target.value)}
                  placeholder="Country"
                />
              </div>
              <div className="form-group">
                <label htmlFor="custom-lat" className="field-label">
                  {t('forms.lat')}
                </label>
                <input
                  id="custom-lat"
                  type="number"
                  step="any"
                  className="cosmic-input"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  placeholder="e.g., 19.0760"
                />
              </div>
              <div className="form-group">
                <label htmlFor="custom-lon" className="field-label">
                  Longitude (°E, −180 to 180) *
                </label>
                <input
                  id="custom-lon"
                  type="number"
                  step="any"
                  className="cosmic-input"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                  placeholder="e.g., 72.8777"
                />
              </div>
            </div>
          )}

          {formErrors.location && (
            <p className="field-error" role="alert">
              {formErrors.location}
            </p>
          )}
          {formErrors.general && (
            <p className="field-error" role="alert">
              {formErrors.general}
            </p>
          )}

          <label className="checkbox-row consent-row">
            <input
              type="checkbox"
              checked={saveConsent}
              onChange={(e) => setSaveConsent(e.target.checked)}
            />
            <span>
              Save my birth details locally in this browser (optional — leave
              unchecked to use without saving).
            </span>
          </label>

          <div className="form-submit-row">
            <button type="submit" className="primary-cosmic-btn">
              {t('birthChart.calculateBtn')}
            </button>
            {accountBirthProfile && (
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={handleLoadAccountProfile}
              >
                Load Saved Account Profile
              </button>
            )}
            {activeChart && (
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={handleSaveToAccount}
                disabled={savingToAccount || !isPersistenceConfigured}
                title={
                  isPersistenceConfigured
                    ? 'Save or update birth profile in your account'
                    : 'Supabase connection required to save to account'
                }
              >
                {savingToAccount
                  ? 'Saving…'
                  : accountBirthProfile
                  ? 'Update Account Birth Profile'
                  : 'Save Birth Profile to Account'}
              </button>
            )}
            {activeChart && !savedProfile && lastSubmittedInput && (
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={handleSaveCurrentProfile}
              >
                Save Locally in Browser
              </button>
            )}
          </div>

          {statusMessage && (
            <p className="profile-status" role="status" aria-live="polite">
              {statusMessage}
            </p>
          )}
        </form>
      </section>

      {activeChart && report && (
        <div className="chart-results" aria-live="polite">
          <div className="chart-meta-banner">
            <div>
              <p className="page-eyebrow">{t('birthExtra.calcBlueprint')}</p>
              <h2 className="chart-owner-title">
                {activeChart.meta.name
                  ? `${activeChart.meta.name}'s Cosmic Profile`
                  : 'Your Cosmic Profile'}
              </h2>
              <p className="chart-meta-details">
                Born {activeChart.meta.dateOfBirth}
                {activeChart.meta.timeOfBirth
                  ? ` at ${activeChart.meta.timeOfBirth}`
                  : ' (time unknown)'}{' '}
                · {activeChart.meta.city}, {activeChart.meta.country} ·{' '}
                {activeChart.meta.timeZone} ({activeChart.meta.utcOffsetLabel})
              </p>
              <p className="chart-tech-note">
                {t('birthExtra.tropicalLabel')}
                {activeChart.meta.houseSystem
                  ? ` · ${activeChart.meta.houseSystem}`
                  : ` · ${t('birthExtra.housesUnavailable')}`}{' '}
                · Ephemeris: {activeChart.meta.ephemerisSource}
              </p>
              {activeChart.meta.dstAmbiguous && (
                <p className="partial-warning">
                  Note: This local time occurred twice during a daylight-saving
                  fall-back in {activeChart.meta.timeZone}. Using the earlier
                  occurrence ({activeChart.meta.utcOffsetLabel}); Ascendant may
                  shift if born in the second hour.
                </p>
              )}
              {activeChart.meta.dstTransitionWarning && (
                <p className="partial-warning">
                  Note: The entered local time falls near a historical daylight-saving
                  transition in {activeChart.meta.timeZone}. Double-check your birth
                  record if your Rising sign is near a cusp.
                </p>
              )}
              {activeChart.meta.historicalTimeZoneWarning && (
                <p className="partial-warning">
                  Note: Pre-1970 timezone rules rely on IANA TZDB historical estimates
                  and may warrant double-checking local records.
                </p>
              )}
              {activeChart.angles?.highLatitudeWarning && (
                <p className="partial-warning">
                  High-latitude birthplace (|lat| &gt; 66.5°): Ascendant calculations
                  can shift rapidly in polar regions.
                </p>
              )}
            </div>

            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => navigate('/compatibility')}
            >
              Compare Compatibility →
            </button>
          </div>

          {/* Big Three Summary Cards */}
          <section className="big-three-grid" aria-label="Big Three summary">
            <article className="big-three-card">
              <div className="big-three-top">
                <ZodiacGlyph
                  id={activeChart.bigThree.sun.signId}
                  name={activeChart.bigThree.sun.signName}
                  className="zodiac-glyph"
                />
                <span className="meta-pill">{t('birthExtra.sunSign')}</span>
              </div>
              <h3>{activeChart.bigThree.sun.signName}</h3>
              <p className="big-three-deg">
                {activeChart.bigThree.sun.formattedDegree} ·{' '}
                {activeChart.bigThree.sun.sign.element} ·{' '}
                {activeChart.bigThree.sun.sign.modality}
                {activeChart.bigThree.sun.house
                  ? ` · House ${activeChart.bigThree.sun.house}`
                  : ''}
              </p>
              <p className="big-three-desc">{t('birthExtra.coreIdentityDesc')}</p>
            </article>

            <article className="big-three-card">
              <div className="big-three-top">
                <ZodiacGlyph
                  id={activeChart.bigThree.moon.signId}
                  name={activeChart.bigThree.moon.signName}
                  className="zodiac-glyph"
                />
                <span className="meta-pill">{t('birthExtra.moonSign')}</span>
              </div>
              <h3>
                {activeChart.bigThree.moon.signUncertain
                  ? activeChart.bigThree.moon.possibleSigns.join(' / ')
                  : activeChart.bigThree.moon.signName}
              </h3>
              <p className="big-three-deg">
                {activeChart.bigThree.moon.signUncertain
                  ? t('birthExtra.exactSignNeedsTime')
                  : `${activeChart.bigThree.moon.formattedDegree} · ${
                      activeChart.bigThree.moon.sign.element
                    }${
                      activeChart.bigThree.moon.house
                        ? ` · House ${activeChart.bigThree.moon.house}`
                        : ''
                    }`}
              </p>
              <p className="big-three-desc">{t('birthExtra.innerFeelingsDesc')}</p>
            </article>

            <article className="big-three-card">
              <div className="big-three-top">
                {activeChart.bigThree.ascendant ? (
                  <ZodiacGlyph
                    id={activeChart.bigThree.ascendant.signId}
                    name={activeChart.bigThree.ascendant.signName}
                    className="zodiac-glyph"
                  />
                ) : (
                  <span className="unknown-emblem" aria-hidden="true">
                    ?
                  </span>
                )}
                <span className="meta-pill">{t('birthExtra.risingSign')}</span>
              </div>
              <h3>
                {activeChart.bigThree.ascendant
                  ? activeChart.bigThree.ascendant.signName
                  : t('birthExtra.timeRequired')}
              </h3>
              <p className="big-three-deg">
                {activeChart.bigThree.ascendant
                  ? `${activeChart.bigThree.ascendant.formattedDegree} · ${activeChart.bigThree.ascendant.sign.element} · House 1`
                  : t('birthExtra.addBirthTimeHint')}
              </p>
              <p className="big-three-desc">{t('birthExtra.outwardPresenceDesc')}</p>
            </article>
          </section>

          {/* Interactive Natal Wheel + Element/Modality Balance */}
          <section className="wheel-balance-grid">
            <div className="wheel-card">
              <h3 className="insight-title">{t('birthExtra.wheelTitle')}</h3>
              <NatalChartWheel chart={activeChart} />
            </div>

            <div className="balance-card">
              <h3 className="insight-title">{t('birthExtra.elementsModalities')}</h3>
              <div className="balance-group">
                <h4>{t('birthExtra.elements')}</h4>
                {Object.entries(activeChart.balance.elements).map(([el, count]) => (
                  <div key={el} className="balance-row">
                    <span>{el}</span>
                    <div className="balance-bar-track">
                      <div
                        className={`balance-bar-fill fill-${el.toLowerCase()}`}
                        style={{ width: `${Math.min(100, count * 16)}%` }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
              <div className="balance-group">
                <h4>{t('birthExtra.modalities')}</h4>
                {Object.entries(activeChart.balance.modalities).map(([mod, count]) => (
                  <div key={mod} className="balance-row">
                    <span>{mod}</span>
                    <div className="balance-bar-track">
                      <div
                        className="balance-bar-fill fill-gold"
                        style={{ width: `${Math.min(100, count * 16)}%` }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>

              {activeChart.houses && (
                <div className="houses-mini-list">
                  <h4>{t('birthExtra.wholeSignHouses')}</h4>
                  <div className="houses-grid-compact">
                    {activeChart.houses.map((h) => (
                      <div key={h.house} className="house-pill" title={HOUSE_THEMES[h.house]}>
                        <span>H{h.house}</span>
                        <strong>{h.signName}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Planetary Placement Table */}
          <section className="table-card" aria-labelledby="placements-table-title">
            <h3 id="placements-table-title" className="insight-title">
              {t('birthExtra.placementsTitle')}
            </h3>
            <div className="table-scroll">
              <table className="placements-table">
                <thead>
                  <tr>
                    <th>{lang === 'gu' ? 'ગ્રહ' : lang === 'hi' ? 'ग्रह' : 'Planet'}</th>
                    <th>{lang === 'gu' ? 'રાશિ' : lang === 'hi' ? 'राशि' : 'Sign'}</th>
                    <th>{lang === 'gu' ? 'અંશ' : lang === 'hi' ? 'अंश' : 'Degree'}</th>
                    <th>{lang === 'gu' ? 'તત્ત્વ' : lang === 'hi' ? 'तत्त्व' : 'Element'}</th>
                    <th>{lang === 'gu' ? 'સ્વભાવ' : lang === 'hi' ? 'स्वभाव' : 'Modality'}</th>
                    <th>{lang === 'gu' ? 'ભાવ' : lang === 'hi' ? 'भाव' : 'House'}</th>
                    <th>{lang === 'gu' ? 'ગતિ' : lang === 'hi' ? 'गति' : 'Motion'}</th>
                    <th>{lang === 'gu' ? 'સ્થિતિ' : lang === 'hi' ? 'स्थिति' : 'Dignity'}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeChart.placements.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="planet-cell-symbol" aria-hidden="true">
                          {p.symbol}
                        </span>{' '}
                        {getPlanetLabel(p.id, p.name, lang)}
                      </td>
                      <td>
                        {p.signUncertain
                          ? `${p.possibleSigns.map((s) => getSignLabel(String(s).toLowerCase(), lang)).join(' / ')} (${t('vedicExtra.uncertain')})`
                          : getSignLabel(p.signId, lang)}
                      </td>
                      <td>{p.signUncertain ? '—' : p.formattedDegree}</td>
                      <td>{p.signUncertain ? '—' : getElementLabel(p.sign.element, lang)}</td>
                      <td>{p.signUncertain ? '—' : getModalityLabel(p.sign.modality, lang)}</td>
                      <td>{p.house ? `${t('vedicExtra.houseWord')} ${p.house}` : '—'}</td>
                      <td>
                        {p.retrograde
                          ? lang === 'gu'
                            ? 'વક્રી ℞'
                            : lang === 'hi'
                            ? 'वक्री ℞'
                            : 'Retrograde ℞'
                          : lang === 'gu'
                          ? 'માર્ગી'
                          : lang === 'hi'
                          ? 'मार्गी'
                          : 'Direct'}
                      </td>
                      <td>{p.essentialDignity ? p.essentialDignity.label : '—'}</td>
                    </tr>
                  ))}
                  {activeChart.angles && (
                    <>
                      <tr className="angle-row">
                        <td>{lang === 'gu' ? 'લગ્ન (ASC)' : lang === 'hi' ? 'लग्न (ASC)' : 'ASC (Ascendant)'}</td>
                        <td>{getSignLabel(activeChart.angles.ascendant.signId, lang)}</td>
                        <td>{activeChart.angles.ascendant.formattedDegree}</td>
                        <td>{getElementLabel(activeChart.angles.ascendant.sign.element, lang)}</td>
                        <td>{getModalityLabel(activeChart.angles.ascendant.sign.modality, lang)}</td>
                        <td>{t('vedicExtra.houseWord')} 1</td>
                        <td>{lang === 'gu' ? 'બિંદુ' : lang === 'hi' ? 'बिंदु' : 'Angle'}</td>
                        <td>—</td>
                      </tr>
                      <tr className="angle-row">
                        <td>{lang === 'gu' ? 'મધ્ય આકાશ (MC)' : lang === 'hi' ? 'मध्य आकाश (MC)' : 'MC (Midheaven)'}</td>
                        <td>{getSignLabel(activeChart.angles.midheaven.signId, lang)}</td>
                        <td>{activeChart.angles.midheaven.formattedDegree}</td>
                        <td>{getElementLabel(activeChart.angles.midheaven.sign.element, lang)}</td>
                        <td>{getModalityLabel(activeChart.angles.midheaven.sign.modality, lang)}</td>
                        <td>—</td>
                        <td>{lang === 'gu' ? 'બિંદુ' : lang === 'hi' ? 'बिंदु' : 'Angle'}</td>
                        <td>—</td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Major Natal Aspects */}
          {activeChart.aspects.length > 0 && (
            <section className="table-card" aria-labelledby="aspects-heading">
              <h3 id="aspects-heading" className="insight-title">
                {lang === 'gu'
                  ? 'મુખ્ય ગ્રહ યોગ'
                  : lang === 'hi'
                  ? 'प्रमुख ग्रह योग'
                  : 'Major Planetary Aspects'}
              </h3>
              <div className="aspects-grid">
                {activeChart.aspects.slice(0, 14).map((asp) => (
                  <div key={asp.id} className="aspect-chip-card">
                    <span className="aspect-symbol" aria-hidden="true">
                      {asp.aspectSymbol}
                    </span>
                    <div>
                      <strong>
                        {asp.bodyA} {asp.aspectName} {asp.bodyB}
                      </strong>
                      <span>
                        Orb {asp.orb}°
                        {asp.applyingStatus ? ` · ${asp.applyingStatus}` : ''}
                        {asp.approximate ? ' · approx.' : ''} · {asp.tone}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Detailed Personalised Interpretation Report */}
          <section className="report-grid" aria-labelledby="report-heading">
            <h2 id="report-heading" className="sr-only">
              Personalised Natal Report
            </h2>
            {(() => {
              const findById = (id) => (report.findings || []).find((f) => f.id === id);
              const coreF = findById('core_identity');
              const emoF = findById('emotional_world');
              const commF = findById('communication_style');
              const loveF = findById('love_relationships');
              const careerF = findById('career_ambition');
              return (
                <>
                  <StructuredReadingSection
                    headingLevel="h3"
                    title={t('birthChart.corePersonality')}
                    meaning={report.corePersonality}
                    why={coreF?.observation || ''}
                    facts={coreF?.supportingFactors || []}
                    limitation={coreF?.limitations || ''}
                  />
                  <StructuredReadingSection
                    headingLevel="h3"
                    title={t('birthChart.emotionalTendencies')}
                    meaning={report.emotionalTendencies}
                    why={emoF?.observation || ''}
                    facts={emoF?.supportingFactors || []}
                    limitation={emoF?.limitations || ''}
                  />
                  <StructuredReadingSection
                    headingLevel="h3"
                    title={t('birthChart.communicationStyle')}
                    meaning={report.communicationStyle}
                    why={commF?.observation || ''}
                    facts={commF?.supportingFactors || []}
                    limitation={commF?.limitations || ''}
                  />
                  <StructuredReadingSection
                    headingLevel="h3"
                    title={t('birthChart.loveAndRelationships')}
                    meaning={report.loveAndRelationships}
                    why={loveF?.observation || ''}
                    facts={loveF?.supportingFactors || []}
                    limitation={loveF?.limitations || ''}
                  />
                  <StructuredReadingSection
                    headingLevel="h3"
                    title={t('birthChart.careerAndAmbition')}
                    meaning={report.careerAndAmbition}
                    why={careerF?.observation || ''}
                    facts={careerF?.supportingFactors || []}
                    limitation={careerF?.limitations || ''}
                  />
                </>
              );
            })()}
            <article className="insight-card">
              <h3 className="insight-title">{t('birthChart.strengths')}</h3>
              <ul className="insight-list">
                {report.strengths.map((s, i) => (
                  <li key={`st-${i}`}>{s}</li>
                ))}
              </ul>
            </article>
            <article className="insight-card">
              <h3 className="insight-title">{t('birthChart.challenges')}</h3>
              <ul className="insight-list">
                {report.challenges.map((c, i) => (
                  <li key={`ch-${i}`}>{c}</li>
                ))}
              </ul>
            </article>
            <article className="insight-card">
              <h3 className="insight-title">{t('birthChart.growthSuggestions')}</h3>
              <ul className="insight-list">
                {report.growthSuggestions.map((g, i) => (
                  <li key={`gr-${i}`}>{g}</li>
                ))}
              </ul>
            </article>
          </section>

          {/* Clearly Distinguished Personalised Daily Section */}
          <section className="table-card daily-blend-section" aria-labelledby="personal-daily-heading">
            <h3 id="personal-daily-heading" className="insight-title">
              Personalised Daily Snapshot
            </h3>
            <div className="context-box context-astrology" style={{ marginBottom: '1rem' }}>
              <span className="context-badge">
                General Sun-Sign Transit Horoscope (The Cosmic Daily)
              </span>
              <p>
                {matchingDailyHoroscope?.reading?.horoscope ||
                  'Daily Sun-sign horoscope is currently unavailable for this date.'}
              </p>
            </div>
            <PersonalDailyReading reading={personalDailyReading} />
          </section>

          <p className="feature-disclaimer">{report.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
