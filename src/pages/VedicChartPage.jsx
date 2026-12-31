import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import VedicChartSvg from '../components/vedic/VedicChartSvg.jsx';
import {
  WORLD_COUNTRIES,
  findCityEntry,
  findCityMatches,
  formatCityLabel,
  formatCoordinates,
  getCityKey,
  searchCities,
} from '../data/worldCities.js';
import { lookupTimezoneFromCoords } from '../utils/timezoneUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import {
  buildFullVedicKundli,
  validateVedicBirthInput,
} from '../vedic/index.js';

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

  const matchingCities = useMemo(
    () => searchCities({ country, query: cityQuery, limit: 20 }),
    [country, cityQuery]
  );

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
      state: matched?.state || '',
      country: matched?.country || country,
      lat: matched?.lat,
      lon: matched?.lon,
      timeZone: matched?.tz || '',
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
            <p className="page-eyebrow">Primary System · Sidereal (Lahiri)</p>
            <h1 id="vedic-page-heading" className="app-page-title">
              Vedic Kundli
            </h1>
            <p className="app-page-sub">
              D1 Rashi, D9 Navamsa, Vimshottari Dasha &amp; Gochar—calculated locally in your browser.
            </p>
          </div>
          <Link to="/birth-chart" className="secondary-cosmic-btn vedic-alt-link">
            Western Chart →
          </Link>
        </div>
      </section>

      <section className="palm-setup-card vedic-form-card" aria-label="Vedic birth details">
        <form onSubmit={handleSubmit} noValidate>
          <div className="birth-form-grid">
            <div className="form-group">
              <label htmlFor="vedic-name" className="field-label">Name (Optional)</label>
              <input
                id="vedic-name"
                type="text"
                className="cosmic-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="vedic-dob" className="field-label">Date of Birth *</label>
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
              <label htmlFor="vedic-tob" className="field-label">Time of Birth {!timeUnknown && '*'}</label>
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
                <span>I don&rsquo;t know my birth time</span>
              </label>
            </div>
          </div>

          <div className="coord-mode-toggle">
            <button
              type="button"
              className={`filter-tab ${!useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(false)}
            >
              Search City
            </button>
            <button
              type="button"
              className={`filter-tab ${useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(true)}
            >
              Manual Coordinates
            </button>
          </div>

          {!useCustomCoords ? (
            <div className="birth-form-grid">
              <div className="form-group">
                <label htmlFor="vedic-country" className="field-label">Country *</label>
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
                <label htmlFor="vedic-city" className="field-label">City of Birth *</label>
                <input
                  id="vedic-city"
                  type="search"
                  className="cosmic-input"
                  value={cityQuery}
                  placeholder={`Search cities in ${country}…`}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setSelectedCity(null);
                  }}
                  autoComplete="off"
                />
                {selectedCity && (
                  <p className="coord-confirm">
                    {formatCityLabel(selectedCity)}, {selectedCity.country} (
                    {formatCoordinates(selectedCity.lat, selectedCity.lon)} · {selectedCity.tz})
                  </p>
                )}
                {formErrors.city && <p className="field-error" role="alert">{formErrors.city}</p>}
                {!selectedCity && (
                  <div className="city-suggestions" role="listbox" aria-label="Verified cities">
                    {matchingCities.length > 0 ? (
                      matchingCities.map((entry) => (
                        <button
                          key={getCityKey(entry)}
                          type="button"
                          role="option"
                          aria-selected="false"
                          className="city-option-btn"
                          onClick={() => handleCitySelect(entry)}
                        >
                          <span>{formatCityLabel(entry)}</span>
                          <span className="city-option-tz">{entry.tz}</span>
                        </button>
                      ))
                    ) : (
                      <p className="city-empty-note">No built-in match. Use Manual Coordinates to enter verified lat/lon.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="birth-form-grid">
              <div className="form-group">
                <label htmlFor="vedic-custom-city" className="field-label">City *</label>
                <input id="vedic-custom-city" className="cosmic-input" value={customCity} onChange={(e) => setCustomCity(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-country" className="field-label">Country *</label>
                <input id="vedic-custom-country" className="cosmic-input" value={customCountry} onChange={(e) => setCustomCountry(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-lat" className="field-label">Latitude (°N) *</label>
                <input id="vedic-custom-lat" type="number" step="any" className="cosmic-input" value={customLat} onChange={(e) => setCustomLat(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="vedic-custom-lon" className="field-label">Longitude (°E) *</label>
                <input id="vedic-custom-lon" type="number" step="any" className="cosmic-input" value={customLon} onChange={(e) => setCustomLon(e.target.value)} />
              </div>
            </div>
          )}

          {formErrors.location && <p className="field-error" role="alert">{formErrors.location}</p>}
          {formErrors.general && <p className="field-error" role="alert">{formErrors.general}</p>}

          <div className="form-submit-row">
            <button type="submit" className="primary-cosmic-btn">
              Generate Vedic Kundli
            </button>
          </div>
        </form>
      </section>

      {kundli && (
        <div className="vedic-results">
          {/* Summary Pills */}
          <div className="vedic-meta-bar">
            <span><strong>Ayanamsa:</strong> Lahiri {kundli.d1.meta.ayanamsaFormatted}</span>
            <span><strong>Lagna:</strong> {kundli.d1.lagna ? kundli.d1.lagna.rashiLabel : 'Unavailable'}</span>
            <span><strong>Janma Rashi:</strong> {kundli.d1.janmaRashi ? kundli.d1.janmaRashi.sanskrit : 'Uncertain'}</span>
            <span><strong>Nakshatra:</strong> {kundli.d1.janmaNakshatra ? kundli.d1.janmaNakshatra.formatted : 'Uncertain'}</span>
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
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'd1' && (
            <section className="vedic-panel" aria-label="D1 Rashi Chart">
              <div className="vedic-split-panel">
                {kundli.d1.bhavas ? (
                  <VedicChartSvg
                    bhavas={kundli.d1.bhavas}
                    title="D1 Rashi Chart"
                    lagnaLabel={kundli.d1.lagna?.rashiSanskrit}
                  />
                ) : (
                  <div className="insight-card">
                    <p>Birth time is unknown—Lagna and 12 Bhavas are omitted. Planetary sidereal positions are shown in the table.</p>
                  </div>
                )}

                <div className="vedic-table-wrap">
                  <table className="vedic-table">
                    <thead>
                      <tr>
                        <th>Graha</th>
                        <th>Rashi</th>
                        <th>Deg</th>
                        <th>Nakshatra</th>
                        <th>Bhava</th>
                        <th>Dignity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kundli.d1.lagna && (
                        <tr>
                          <td><strong>Lagna</strong></td>
                          <td>{kundli.d1.lagna.rashiSanskrit}</td>
                          <td>{kundli.d1.lagna.formattedDegree}</td>
                          <td>{kundli.d1.lagna.nakshatra.formatted}</td>
                          <td>1</td>
                          <td>—</td>
                        </tr>
                      )}
                      {kundli.d1.grahas.map((g) => (
                        <tr key={g.id}>
                          <td>
                            <strong>{g.shortName}</strong>
                            {g.retrograde && g.id !== 'rahu' && g.id !== 'ketu' ? ' ℞' : ''}
                          </td>
                          <td>{g.rashiUncertain ? g.possibleRashis.join(' / ') : g.rashiSanskrit}</td>
                          <td>{g.rashiUncertain ? '—' : g.formattedDegree}</td>
                          <td>{g.nakshatraUncertain ? g.possibleNakshatras.join(' / ') : g.nakshatra.formatted}</td>
                          <td>{g.house ?? '—'}</td>
                          <td>{g.dignity?.label || '—'}</td>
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
                    title="D9 Navamsa"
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
                        <th>Graha</th>
                        <th>D1 Rashi</th>
                        <th>D9 Navamsa</th>
                        <th>Bhava</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kundli.d9.grahas.map((g) => (
                        <tr key={g.id}>
                          <td><strong>{g.shortName}</strong></td>
                          <td>{g.d1RashiSanskrit}</td>
                          <td>{g.uncertain ? 'Uncertain' : g.rashiSanskrit}</td>
                          <td>{g.house ?? '—'}</td>
                          <td>{g.vargottama ? 'Vargottama' : g.dignity?.label || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="vedic-footnote">{kundli.d9.note}</p>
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
                      <span className="dash-tile-label">Current Mahadasha</span>
                      <h3>{kundli.dasha.currentMahadasha?.lordFullName || '—'}</h3>
                      <p>{kundli.dasha.currentMahadasha?.startIso} → {kundli.dasha.currentMahadasha?.endIso}</p>
                    </div>
                    <div>
                      <span className="dash-tile-label">Current Antardasha</span>
                      <h3>{kundli.dasha.currentAntardasha?.lordFullName || '—'}</h3>
                      <p>{kundli.dasha.currentAntardasha?.startIso} → {kundli.dasha.currentAntardasha?.endIso}</p>
                    </div>
                    <div>
                      <span className="dash-tile-label">Balance at Birth</span>
                      <h3>{kundli.dasha.birthMahadasha.lordName}</h3>
                      <p>{kundli.dasha.balanceAtBirthFormatted} ({kundli.dasha.birthNakshatra})</p>
                    </div>
                  </div>

                  <div className="vedic-dasha-list">
                    {kundli.dasha.mahadashas.map((md) => {
                      const isCurrent = kundli.dasha.currentMahadasha?.lordId === md.lordId;
                      return (
                        <details key={md.lordId} className={`vedic-dasha-item ${isCurrent ? 'is-current' : ''}`} open={isCurrent}>
                          <summary>
                            <strong>{md.lordFullName}</strong>
                            <span>{md.startIso} → {md.endIso}</span>
                          </summary>
                          <div className="vedic-ad-grid">
                            {md.antardashas.map((ad) => {
                              const adCurrent =
                                isCurrent && kundli.dasha.currentAntardasha?.lordId === ad.lordId;
                              return (
                                <div key={`${md.lordId}-${ad.lordId}`} className={`vedic-ad-pill ${adCurrent ? 'is-current' : ''}`}>
                                  <strong>{ad.lordName}</strong>
                                  <small>{ad.startIso} → {ad.endIso}</small>
                                </div>
                              );
                            })}
                          </div>
                        </details>
                      );
                    })}
                  </div>
                  <p className="vedic-footnote">{kundli.dasha.note}</p>
                </>
              )}
            </section>
          )}

          {activeTab === 'gochar' && kundli.gochar && (
            <section className="vedic-panel" aria-label="Vedic Gochar">
              <div className="vedic-meta-bar">
                <span><strong>Date:</strong> {kundli.gochar.dateKey} (12:00 IST)</span>
                <span><strong>Lahiri:</strong> {kundli.gochar.ayanamsaFormatted}</span>
                <span>
                  <strong>Sade Sati:</strong>{' '}
                  {kundli.gochar.sadeSati.active ? kundli.gochar.sadeSati.phase : 'Not active'}
                </span>
              </div>

              <div className="vedic-table-wrap">
                <table className="vedic-table">
                  <thead>
                    <tr>
                      <th>Graha</th>
                      <th>Transit Rashi</th>
                      <th>From Moon</th>
                      <th>From Lagna</th>
                      <th>Drishti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kundli.gochar.placements.map((g) => (
                      <tr key={g.id}>
                        <td><strong>{g.shortName}</strong>{g.retrograde && g.id !== 'rahu' && g.id !== 'ketu' ? ' ℞' : ''}</td>
                        <td>{g.rashiSanskrit} ({g.formattedDegree})</td>
                        <td>{g.houseFromMoon ? `House ${g.houseFromMoon}` : '—'}</td>
                        <td>{g.houseFromLagna ? `House ${g.houseFromLagna}` : '—'}</td>
                        <td>
                          {[
                            g.drishtiOnMoon ? 'Moon' : null,
                            g.drishtiOnLagna ? 'Lagna' : null,
                          ].filter(Boolean).join(', ') || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'insights' && kundli.interpretation && (
            <section className="vedic-panel vedic-insights-grid" aria-label="Traditional Vedic Interpretations">
              {kundli.interpretation.sections.map((sec) => (
                <article key={sec.id} className="insight-card">
                  <h2 className="insight-title">{sec.title}</h2>
                  <p className="vedic-fact-line"><strong>Calculated:</strong> {sec.fact}</p>
                  <p>{sec.meaning}</p>
                </article>
              ))}
            </section>
          )}

          <p className="feature-disclaimer" style={{ marginTop: '1.25rem' }}>
            {kundli.interpretation?.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
