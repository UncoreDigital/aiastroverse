import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import VedicChartSvg from '../components/vedic/VedicChartSvg.jsx';
import {
  WORLD_COUNTRIES,
  findCityEntry,
  findCityMatches,
} from '../data/worldCities.js';
import LocationPicker from '../components/LocationPicker.jsx';
import { lookupTimezoneFromCoords } from '../utils/timezoneUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import {
  buildFullVedicKundli,
  validateVedicBirthInput,
} from '../vedic/index.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import {
  localizeD9Note,
  localizeDashaNote,
  localizeDignity,
  localizeGraha,
  localizeNakshatraText,
  localizeRashi,
  localizeSadeSati,
  localizeVedicInterpretation,
} from '../i18n/readings/vedicTranslations.js';

const TABS = [
  { id: 'd1', label: 'D1 Rashi' },
  { id: 'd9', label: 'D9 Navamsa' },
  { id: 'dasha', label: 'Vimshottari Dasha' },
  { id: 'gochar', label: 'Gochar' },
  { id: 'insights', label: 'Insights' },
];

export default function VedicChartPage() {
  const { localDateKey, savedProfile } = useCosmic();
  const { birthProfile: accountBirthProfile } = useUserData();
  const { lang, t } = useLanguage();

  const initialSource = accountBirthProfile || savedProfile || null;

  const [name, setName] = useState(initialSource?.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(initialSource?.dateOfBirth || '');
  const [timeOfBirth, setTimeOfBirth] = useState(
    initialSource?.timeUnknown ? '' : initialSource?.timeOfBirth || ''
  );
  const [timeUnknown, setTimeUnknown] = useState(Boolean(initialSource?.timeUnknown));
  const [country, setCountry] = useState(initialSource?.country || 'India');
  const [cityQuery, setCityQuery] = useState(initialSource?.city || '');
  const [selectedCity, setSelectedCity] = useState(() =>
    initialSource && !initialSource.customCoords
      ? findCityEntry(initialSource.city, initialSource.country, initialSource.state)
      : null
  );
  const [useCustomCoords, setUseCustomCoords] = useState(Boolean(initialSource?.customCoords));
  const [customCity, setCustomCity] = useState(initialSource?.city || '');
  const [customCountry, setCustomCountry] = useState(initialSource?.country || '');
  const [customLat, setCustomLat] = useState(
    initialSource?.customCoords ? String(initialSource.lat ?? '') : ''
  );
  const [customLon, setCustomLon] = useState(
    initialSource?.customCoords ? String(initialSource.lon ?? '') : ''
  );

  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState('d1');
  const [kundli, setKundli] = useState(() => {
    if (!initialSource?.dateOfBirth || !initialSource?.lat) return null;
    try {
      return buildFullVedicKundli(initialSource, localDateKey);
    } catch {
      return null;
    }
  });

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
      };
    }

    const exactMatches = selectedCity
      ? [selectedCity]
      : findCityMatches(cityQuery, country);
    if (!selectedCity && exactMatches.length > 1) {
      const states = exactMatches.map((m) => m.state).filter(Boolean).join(', ');
      throw new Error(
        `Multiple cities named "${cityQuery.trim()}" exist in ${country} (${states}). Select the exact city and state.`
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
    };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    let resolved;
    try {
      resolved = resolveInput();
    } catch (err) {
      setFormErrors({ location: err.message });
      return;
    }

    const errors = validateVedicBirthInput(resolved, localDateKey);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const calculated = buildFullVedicKundli(resolved, localDateKey);
      setFormErrors({});
      setKundli(calculated);
      setActiveTab('d1');
    } catch (err) {
      setFormErrors({ general: err?.message || 'Could not calculate Vedic Kundli.' });
    }
  };

  return (
    <div className="feature-page container vedic-page">
      <PageMeta
        title="Vedic Kundli — D1, D9, Dasha & Gochar"
        description="Sidereal (Lahiri / Chitrapaksha) Vedic astrology Kundli with D1 Rashi, D9 Navamsa, Vimshottari Dasha, and Gochar transits."
        path="/vedic"
      />

      <section className="app-page-head" aria-labelledby="vedic-page-heading">
        <div className="vedic-head-row">
          <div>
            <p className="page-eyebrow">{t('vedic.eyebrow')}</p>
            <h1 id="vedic-page-heading" className="app-page-title">
              {t('vedic.title')}
            </h1>
            <p className="app-page-sub">
              {t('vedic.subtitle')}
            </p>
          </div>
          <Link to="/birth-chart" className="secondary-cosmic-btn vedic-alt-link">
            {t('vedic.westernLink')}
          </Link>
        </div>
      </section>

      <section className="palm-setup-card vedic-form-card" aria-label="Vedic birth details">
        <form onSubmit={handleSubmit} noValidate>
          <div className="birth-form-grid">
            <div className="form-group">
              <label htmlFor="vedic-name" className="field-label">{t('forms.nameOptional')}</label>
              <input
                id="vedic-name"
                type="text"
                className="cosmic-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'gu' ? 'તમારું નામ' : lang === 'hi' ? 'आपका नाम' : 'Your name'}
              />
            </div>

            <div className="form-group">
              <label htmlFor="vedic-dob" className="field-label">{t('forms.dobRequired')}</label>
              <input
                id="vedic-dob"
                type="date"
                className="cosmic-input"
                value={dateOfBirth}
                max={localDateKey}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
              {formErrors.dateOfBirth && <p className="field-error" role="alert">{formErrors.dateOfBirth}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="vedic-tob" className="field-label">{t('forms.tob')} {!timeUnknown && '*'}</label>
              <input
                id="vedic-tob"
                type="time"
                className="cosmic-input"
                value={timeUnknown ? '' : timeOfBirth}
                disabled={timeUnknown}
                onChange={(e) => setTimeOfBirth(e.target.value)}
              />
              {formErrors.timeOfBirth && <p className="field-error" role="alert">{formErrors.timeOfBirth}</p>}
            </div>

            <div className="form-group form-checkbox-align">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={timeUnknown}
                  onChange={(e) => setTimeUnknown(e.target.checked)}
                />
                <span>{t('forms.timeUnknownFull')}</span>
              </label>
            </div>
          </div>

          <div className="coord-mode-toggle">
            <button
              type="button"
              className={`filter-tab ${!useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(false)}
            >
              {lang === 'gu' ? 'શહેર શોધો' : lang === 'hi' ? 'शहर खोजें' : 'Search City'}
            </button>
            <button
              type="button"
              className={`filter-tab ${useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(true)}
            >
              {lang === 'gu' ? 'જાતે કોઓર્ડિનેટ્સ લખો' : lang === 'hi' ? 'खुद कोऑर्डिनेट्स लिखें' : 'Manual Coordinates'}
            </button>
          </div>

          {!useCustomCoords ? (
            <div className="birth-form-grid">
              <div className="form-group">
                <label htmlFor="vedic-country" className="field-label">{t('forms.countryRequired')}</label>
                <select
                  id="vedic-country"
                  className="cosmic-select"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    setSelectedCity(null);
                    setCityQuery('');
                  }}
                >
                  {WORLD_COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group city-search-group">
                <LocationPicker
                  inputId="vedic-city"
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
                <label htmlFor="vedic-custom-city" className="field-label">{t('forms.city')}</label>
                <input id="vedic-custom-city" className="cosmic-input" value={customCity} onChange={(e) => setCustomCity(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-country" className="field-label">{t('forms.countryRequired')}</label>
                <input id="vedic-custom-country" className="cosmic-input" value={customCountry} onChange={(e) => setCustomCountry(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-lat" className="field-label">{t('forms.lat')}</label>
                <input id="vedic-custom-lat" type="number" step="any" className="cosmic-input" value={customLat} onChange={(e) => setCustomLat(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-lon" className="field-label">{t('forms.lon')}</label>
                <input id="vedic-custom-lon" type="number" step="any" className="cosmic-input" value={customLon} onChange={(e) => setCustomLon(e.target.value)} />
              </div>
            </div>
          )}

          {formErrors.location && <p className="field-error" role="alert">{formErrors.location}</p>}
          {formErrors.general && <p className="field-error" role="alert">{formErrors.general}</p>}

          <div className="form-submit-row">
            <button type="submit" className="primary-cosmic-btn">
              {t('vedic.generateBtn')}
            </button>
          </div>
        </form>
      </section>

      {kundli && (() => {
        const displayInterp = localizeVedicInterpretation(kundli, lang);
        const tabLabels = {
          d1: t('vedic.tabD1'),
          d9: t('vedic.tabD9'),
          dasha: t('vedic.tabDasha'),
          gochar: t('vedic.tabGochar'),
          insights: t('vedic.tabInsights'),
        };
        return (
        <div className="vedic-results">
          {/* Summary Pills */}
          <div className="vedic-meta-bar">
            <span><strong>{t('vedicExtra.ayanamsaLabel')}:</strong> Lahiri {kundli.d1.meta.ayanamsaFormatted}</span>
            <span><strong>{t('vedicExtra.lagnaLabel')}:</strong> {kundli.d1.lagna ? localizeRashi(kundli.d1.lagna.rashiId, kundli.d1.lagna.rashiLabel, lang) : t('vedicExtra.unavailable')}</span>
            <span><strong>{t('vedicExtra.janmaRashiLabel')}:</strong> {kundli.d1.janmaRashi ? localizeRashi(kundli.d1.janmaRashi.id, kundli.d1.janmaRashi.sanskrit, lang) : t('vedicExtra.uncertain')}</span>
            <span><strong>{t('vedicExtra.nakshatraLabel')}:</strong> {kundli.d1.janmaNakshatra ? localizeNakshatraText(kundli.d1.janmaNakshatra.formatted, lang) : t('vedicExtra.uncertain')}</span>
          </div>

          {kundli.d1.meta.dstAmbiguous && (
            <p className="partial-warning">
              Local birth time fell during a DST fall-back fold in {kundli.d1.meta.timeZone}; using the earlier occurrence ({kundli.d1.meta.utcOffsetLabel}).
            </p>
          )}
          {kundli.d1.meta.historicalTimeZoneWarning && (
            <p className="partial-warning">
              Pre-1970 birth date uses historical IANA TZDB estimates; verify local time records if near a Lagna cusp.
            </p>
          )}
          {kundli.interpretation?.limitations?.length > 0 && (
            <p className="partial-warning">
              {kundli.interpretation.limitations.join(' ')}
            </p>
          )}

          {/* Section Tabs */}
          <div className="filter-tabs vedic-tabs" role="tablist" aria-label="Vedic chart sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                className={`filter-tab ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {tabLabels[t.id] || t.label}
              </button>
            ))}
          </div>

          {activeTab === 'd1' && (
            <section className="vedic-panel" aria-label="D1 Rashi Chart">
              <div className="vedic-split-panel">
                {kundli.d1.bhavas ? (
                  <VedicChartSvg
                    bhavas={kundli.d1.bhavas}
                    title={t('vedicExtra.d1Title')}
                    lagnaLabel={kundli.d1.lagna?.rashiSanskrit}
                  />
                ) : (
                  <div className="insight-card">
                    <p>{t('vedicExtra.timeUnknownNotice')}</p>
                  </div>
                )}

                <div className="vedic-table-wrap">
                  <table className="vedic-table">
                    <thead>
                      <tr>
                        <th>{t('vedicExtra.grahaCol')}</th>
                        <th>{t('vedicExtra.rashiCol')}</th>
                        <th>{t('vedicExtra.degCol')}</th>
                        <th>{t('vedicExtra.nakshatraCol')}</th>
                        <th>{t('vedicExtra.bhavaCol')}</th>
                        <th>{t('vedicExtra.dignityCol')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kundli.d1.lagna && (
                        <tr>
                          <td><strong>{t('vedicExtra.lagnaWord')}</strong></td>
                          <td>{localizeRashi(kundli.d1.lagna.rashiId, kundli.d1.lagna.rashiSanskrit, lang)}</td>
                          <td>{kundli.d1.lagna.formattedDegree}</td>
                          <td>{localizeNakshatraText(kundli.d1.lagna.nakshatra.formatted, lang)}</td>
                          <td>1</td>
                          <td>—</td>
                        </tr>
                      )}
                      {kundli.d1.grahas.map((g) => (
                        <tr key={g.id}>
                          <td>
                            <strong>{localizeGraha(g.id, g.shortName, lang)}</strong>
                            {g.retrograde && g.id !== 'rahu' && g.id !== 'ketu' ? ' ℞' : ''}
                          </td>
                          <td>
                            {g.rashiUncertain
                              ? g.possibleRashis.map((r) => localizeRashi(null, r, lang)).join(' / ')
                              : localizeRashi(g.rashiId, g.rashiSanskrit, lang)}
                          </td>
                          <td>{g.rashiUncertain ? '—' : g.formattedDegree}</td>
                          <td>
                            {g.nakshatraUncertain
                              ? g.possibleNakshatras.map((n) => localizeNakshatraText(n, lang)).join(' / ')
                              : localizeNakshatraText(g.nakshatra.formatted, lang)}
                          </td>
                          <td>{g.house ?? '—'}</td>
                          <td>{localizeDignity(g.dignity, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'd9' && kundli.d9 && (
            <section className="vedic-panel" aria-label="D9 Navamsa Chart">
              <div className="vedic-split-panel">
                {kundli.d9.bhavas ? (
                  <VedicChartSvg
                    bhavas={kundli.d9.bhavas}
                    title={t('vedicExtra.d9Title')}
                    lagnaLabel={kundli.d9.lagna?.rashiSanskrit}
                  />
                ) : (
                  <div className="insight-card">
                    <p>{kundli.d9.note}</p>
                  </div>
                )}

                <div className="vedic-table-wrap">
                  <table className="vedic-table">
                    <thead>
                      <tr>
                        <th>{t('vedicExtra.grahaCol')}</th>
                        <th>{t('vedicExtra.d1RashiCol')}</th>
                        <th>{t('vedicExtra.d9NavamsaCol')}</th>
                        <th>{t('vedicExtra.bhavaCol')}</th>
                        <th>{t('vedicExtra.statusCol')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kundli.d9.grahas.map((g) => (
                        <tr key={g.id}>
                          <td><strong>{localizeGraha(g.id, g.shortName, lang)}</strong></td>
                          <td>{localizeRashi(null, g.d1RashiSanskrit, lang)}</td>
                          <td>{g.uncertain ? t('vedicExtra.uncertain') : localizeRashi(g.rashiId, g.rashiSanskrit, lang)}</td>
                          <td>{g.house ?? '—'}</td>
                          <td>{g.vargottama ? t('vedicExtra.vargottama') : localizeDignity(g.dignity, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="vedic-footnote">{localizeD9Note(kundli.d9.note, lang)}</p>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'dasha' && kundli.dasha && (
            <section className="vedic-panel" aria-label="Vimshottari Dasha">
              {!kundli.dasha.available ? (
                <div className="insight-card"><p>{kundli.dasha.reason}</p></div>
              ) : (
                <>
                  <div className="vedic-dasha-now">
                    <div>
                      <span className="dash-tile-label">{t('vedicExtra.currentMaha')}</span>
                      <h3>{kundli.dasha.currentMahadasha ? localizeGraha(kundli.dasha.currentMahadasha.lordId, kundli.dasha.currentMahadasha.lordFullName, lang) : '—'}</h3>
                      <p>{kundli.dasha.currentMahadasha?.startIso} → {kundli.dasha.currentMahadasha?.endIso}</p>
                    </div>
                    <div>
                      <span className="dash-tile-label">{t('vedicExtra.currentAntar')}</span>
                      <h3>{kundli.dasha.currentAntardasha ? localizeGraha(kundli.dasha.currentAntardasha.lordId, kundli.dasha.currentAntardasha.lordFullName, lang) : '—'}</h3>
                      <p>{kundli.dasha.currentAntardasha?.startIso} → {kundli.dasha.currentAntardasha?.endIso}</p>
                    </div>
                    <div>
                      <span className="dash-tile-label">{t('vedicExtra.balanceAtBirth')}</span>
                      <h3>{localizeGraha(kundli.dasha.birthMahadasha.lordId, kundli.dasha.birthMahadasha.lordName, lang)}</h3>
                      <p>{kundli.dasha.balanceAtBirthFormatted} ({localizeNakshatraText(kundli.dasha.birthNakshatra, lang)})</p>
                    </div>
                  </div>

                  <div className="vedic-dasha-list">
                    {kundli.dasha.mahadashas.map((md) => {
                      const isCurrent = kundli.dasha.currentMahadasha?.lordId === md.lordId;
                      return (
                        <details key={md.lordId} className={`vedic-dasha-item ${isCurrent ? 'is-current' : ''}`} open={isCurrent}>
                          <summary>
                            <strong>{localizeGraha(md.lordId, md.lordFullName, lang)}</strong>
                            <span>{md.startIso} → {md.endIso}</span>
                          </summary>
                          <div className="vedic-ad-grid">
                            {md.antardashas.map((ad) => {
                              const adCurrent =
                                isCurrent && kundli.dasha.currentAntardasha?.lordId === ad.lordId;
                              return (
                                <div key={`${md.lordId}-${ad.lordId}`} className={`vedic-ad-pill ${adCurrent ? 'is-current' : ''}`}>
                                  <strong>{localizeGraha(ad.lordId, ad.lordName, lang)}</strong>
                                  <small>{ad.startIso} → {ad.endIso}</small>
                                </div>
                              );
                            })}
                          </div>
                        </details>
                      );
                    })}
                  </div>
                  <p className="vedic-footnote">{localizeDashaNote(kundli.dasha.note, lang)}</p>
                </>
              )}
            </section>
          )}

          {activeTab === 'gochar' && kundli.gochar && (
            <section className="vedic-panel" aria-label="Vedic Gochar">
              <div className="vedic-meta-bar">
                <span><strong>{t('vedicExtra.dateLabel')}:</strong> {kundli.gochar.dateKey} (12:00 {t('common.ist')})</span>
                <span><strong>Lahiri:</strong> {kundli.gochar.ayanamsaFormatted}</span>
                <span>
                  <strong>{t('vedicExtra.sadeSatiLabel')}:</strong>{' '}
                  {kundli.gochar.sadeSati.active === true
                    ? localizeSadeSati(kundli.gochar.sadeSati.phase, lang)
                    : kundli.gochar.sadeSati.active === false
                    ? t('vedicExtra.notActive')
                    : t('vedicExtra.indeterminate')}
                </span>
              </div>

              <div className="vedic-table-wrap">
                <table className="vedic-table">
                  <thead>
                    <tr>
                      <th>{t('vedicExtra.grahaCol')}</th>
                      <th>{t('vedicExtra.transitRashiCol')}</th>
                      <th>{t('vedicExtra.fromMoonCol')}</th>
                      <th>{t('vedicExtra.fromLagnaCol')}</th>
                      <th>{t('vedicExtra.drishtiCol')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kundli.gochar.placements.map((g) => (
                      <tr key={g.id}>
                        <td><strong>{localizeGraha(g.id, g.shortName, lang)}</strong>{g.retrograde && g.id !== 'rahu' && g.id !== 'ketu' ? ' ℞' : ''}</td>
                        <td>{localizeRashi(g.rashiId, g.rashiSanskrit, lang)} ({g.formattedDegree})</td>
                        <td>{g.houseFromMoon ? `${t('vedicExtra.houseWord')} ${g.houseFromMoon}` : '—'}</td>
                        <td>{g.houseFromLagna ? `${t('vedicExtra.houseWord')} ${g.houseFromLagna}` : '—'}</td>
                        <td>
                          {[
                            g.drishtiOnMoon ? t('vedicExtra.moonWord') : null,
                            g.drishtiOnLagna ? t('vedicExtra.lagnaWord') : null,
                          ].filter(Boolean).join(', ') || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'insights' && displayInterp && (
            <section className="vedic-panel vedic-insights-grid" aria-label="Vedic Reading">
              {displayInterp.sections.map((sec) => (
                <article key={sec.id} className="insight-card">
                  <h2 className="insight-title">{sec.title}</h2>
                  <p>{sec.meaning}</p>
                  {sec.watchFor && (
                    <p className="space-muted-note" style={{ marginTop: '0.55rem' }}>
                      <strong>{t('common.watchFor')}:</strong> {sec.watchFor}
                    </p>
                  )}
                  {sec.fact && (
                    <details className="horoscope-factors-drawer" style={{ marginTop: '0.75rem' }}>
                      <summary>{t('common.chartDetails')}</summary>
                      <div className="horoscope-factors-body">
                        <p className="vedic-fact-line">{sec.fact}</p>
                      </div>
                    </details>
                  )}
                </article>
              ))}
            </section>
          )}

          <p className="feature-disclaimer" style={{ marginTop: '1.25rem' }}>
            {displayInterp?.disclaimer}
          </p>
        </div>
        );
      })()}
    </div>
  );
}
