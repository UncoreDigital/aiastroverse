import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SYNASTRY_ASPECTS, SYNASTRY_CATEGORY_MAP } from '../data/synastryConfig.js';
import { findCityEntry, findCityMatches } from '../data/worldCities.js';
import { lookupTimezoneFromCoords } from '../utils/timezoneUtils.js';
import { runSynastryAnalysis } from '../utils/synastry.js';
import { getKolkataDateKey } from '../utils/dateUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import SynastryPersonForm from '../components/synastry/SynastryPersonForm.jsx';
import SynastryChartSummary from '../components/synastry/SynastryChartSummary.jsx';
import SynastryWheel from '../components/synastry/SynastryWheel.jsx';

function makeEmptyPerson(defaultCountry = 'India') {
  return {
    name: '',
    dateOfBirth: '',
    timeOfBirth: '',
    timeUnknown: false,
    country: defaultCountry,
    cityQuery: '',
    selectedCity: null,
    useCustomCoords: false,
    customCity: '',
    customCountry: '',
    customLat: '',
    customLon: '',
  };
}

function resolvePersonInput(form, fallbackLabel) {
  if (form.useCustomCoords) {
    const parsedLat = Number(form.customLat);
    const parsedLon = Number(form.customLon);
    let timeZone = '';
    if (
      form.customLat.trim() !== '' &&
      form.customLon.trim() !== '' &&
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
      name: form.name.trim() || fallbackLabel,
      dateOfBirth: form.dateOfBirth,
      timeOfBirth: form.timeOfBirth,
      timeUnknown: form.timeUnknown,
      city: form.customCity,
      country: form.customCountry,
      lat: form.customLat.trim() === '' ? NaN : parsedLat,
      lon: form.customLon.trim() === '' ? NaN : parsedLon,
      timeZone,
    };
  }

  const exactMatches = form.selectedCity
    ? [form.selectedCity]
    : findCityMatches(form.cityQuery, form.country);
  if (!form.selectedCity && exactMatches.length > 1) {
    const states = exactMatches.map((m) => m.state).filter(Boolean).join(', ');
    return {
      name: form.name.trim() || fallbackLabel,
      dateOfBirth: form.dateOfBirth,
      timeOfBirth: form.timeOfBirth,
      timeUnknown: form.timeUnknown,
      city: form.cityQuery,
      country: form.country,
      lat: NaN,
      lon: NaN,
      timeZone: '',
      ambiguousCityError: `Multiple cities named "${form.cityQuery.trim()}" exist in ${form.country} (${states}). Select the exact city and state.`,
    };
  }
  const matched = exactMatches[0] || findCityEntry(form.cityQuery, form.country);
  return {
    name: form.name.trim() || fallbackLabel,
    dateOfBirth: form.dateOfBirth,
    timeOfBirth: form.timeOfBirth,
    timeUnknown: form.timeUnknown,
    city: matched?.city || form.cityQuery,
    district: matched?.district || '',
    taluka: matched?.taluka || '',
    state: matched?.state || '',
    country: matched?.country || form.country,
    lat: matched?.lat ?? NaN,
    lon: matched?.lon ?? NaN,
    timeZone: matched?.tz || '',
  };
}

export default function SynastryPage() {
  const { activeChart, now } = useCosmic();
  const [personA, setPersonA] = useState(() => makeEmptyPerson('India'));
  const [personB, setPersonB] = useState(() => makeEmptyPerson('India'));
  const [errorsA, setErrorsA] = useState({});
  const [errorsB, setErrorsB] = useState({});
  const [analysisError, setAnalysisError] = useState('');
  const [result, setResult] = useState(null);
  const [aspectFilter, setAspectFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const todayKey = useMemo(() => getKolkataDateKey(now), [now]);

  const handleLoadFromProfile = () => {
    if (!activeChart?.meta) return;
    const m = activeChart.meta;
    const presetCity = findCityEntry(m.city, m.country, m.state);
    setPersonA({
      name: m.name || 'Me',
      dateOfBirth: m.dateOfBirth || '',
      timeOfBirth: m.timeUnknown ? '' : m.timeOfBirth || '',
      timeUnknown: Boolean(m.timeUnknown),
      country: m.country || 'India',
      cityQuery: m.city || '',
      selectedCity: presetCity,
      useCustomCoords: !presetCity,
      customCity: m.city || '',
      customCountry: m.country || '',
      customLat: presetCity ? '' : String(m.lat ?? ''),
      customLon: presetCity ? '' : String(m.lon ?? ''),
    });
    setErrorsA({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAnalysisError('');

    const inputA = resolvePersonInput(personA, 'Person A');
    const inputB = resolvePersonInput(personB, 'Person B');

    try {
      const outcome = runSynastryAnalysis(inputA, inputB, todayKey);
      setErrorsA(outcome.errorsA);
      setErrorsB(outcome.errorsB);

      if (!outcome.ok) {
        const nextErrA = inputA.ambiguousCityError
          ? { ...outcome.errorsA, location: inputA.ambiguousCityError }
          : outcome.errorsA;
        const nextErrB = inputB.ambiguousCityError
          ? { ...outcome.errorsB, location: inputB.ambiguousCityError }
          : outcome.errorsB;
        setErrorsA(nextErrA);
        setErrorsB(nextErrB);
        setResult(null);
        setAnalysisError('Please review the highlighted birth details for both charts.');
        return;
      }

      setResult(outcome);
      setAspectFilter('all');
      setCategoryFilter('all');
    } catch (err) {
      setResult(null);
      setAnalysisError(
        err?.message ||
          'Unable to calculate both natal charts with the details provided. Please double-check dates, times, and locations.'
      );
    }
  };

  const handleClear = () => {
    setPersonA(makeEmptyPerson('India'));
    setPersonB(makeEmptyPerson('India'));
    setErrorsA({});
    setErrorsB({});
    setAnalysisError('');
    setResult(null);
  };

  const filteredTableAspects = useMemo(() => {
    if (!result?.aspects) return [];
    return result.aspects.filter((asp) => {
      if (aspectFilter !== 'all' && asp.aspectId !== aspectFilter) return false;
      if (categoryFilter !== 'all' && asp.category !== categoryFilter) return false;
      return true;
    });
  }, [result, aspectFilter, categoryFilter]);

  return (
    <div className="feature-page container synastry-page">
      <PageMeta
        title="Relationship Synastry — Two-Chart Comparison"
        description="Compare two tropical natal birth charts privately in your browser with real cross-chart planetary aspects, a dual-ring synastry wheel, and balanced relationship reflections."
        path="/synastry"
      />

      <section className="page-hero" aria-labelledby="synastry-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Explore Astrology · Two-Chart Comparison</p>
        <h1 id="synastry-heading" className="page-title">
          Relationship Synastry
        </h1>
        <p className="page-subtitle">
          Compare two full birth charts side by side using real tropical planetary
          longitudes. Explore how emotional needs, communication, affection, drive,
          and long-term rhythms interact—privately inside your browser.
        </p>
      </section>

      <section className="synastry-form-section" aria-labelledby="synastry-input-title">
        <div className="synastry-section-intro">
          <h2 id="synastry-input-title" className="section-title">
            Enter Both Birth Charts
          </h2>
          <p className="synastry-privacy-note">
            <strong>Local &amp; private:</strong> Neither person’s birth details leave
            your device, get logged, or are saved automatically. No account is required.
            Calculations reuse our single offline <code>astronomy-engine</code> ephemeris.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="synastry-persons-grid">
            <SynastryPersonForm
              idPrefix="person-a"
              heading="Person A (Inner Gold Ring)"
              accent="gold"
              value={personA}
              errors={errorsA}
              onChange={(next) => {
                setPersonA(next);
                if (Object.keys(errorsA).length) setErrorsA({});
              }}
              onSelectCity={(entry) => {
                setPersonA((prev) => ({
                  ...prev,
                  country: entry.country,
                  cityQuery: entry.city,
                  selectedCity: entry,
                }));
                setErrorsA((prev) => ({ ...prev, city: undefined, location: undefined }));
              }}
              onLoadSavedProfile={activeChart ? handleLoadFromProfile : null}
              savedProfileLabel={activeChart?.meta?.name || null}
            />

            <SynastryPersonForm
              idPrefix="person-b"
              heading="Person B (Outer Lavender Ring)"
              accent="lavender"
              value={personB}
              errors={errorsB}
              onChange={(next) => {
                setPersonB(next);
                if (Object.keys(errorsB).length) setErrorsB({});
              }}
              onSelectCity={(entry) => {
                setPersonB((prev) => ({
                  ...prev,
                  country: entry.country,
                  cityQuery: entry.city,
                  selectedCity: entry,
                }));
                setErrorsB((prev) => ({ ...prev, city: undefined, location: undefined }));
              }}
            />
          </div>

          {analysisError && (
            <div className="synastry-error-banner" role="alert">
              {analysisError}
            </div>
          )}

          <div className="synastry-form-actions">
            <button type="submit" className="primary-cosmic-btn">
              Compare Both Charts
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={handleClear}
            >
              Clear Details
            </button>
            <Link to="/compatibility" className="synastry-alt-link">
              Looking for quick Sun-sign compatibility instead? →
            </Link>
          </div>
        </form>
      </section>

      {result?.ok && (
        <div className="synastry-results" aria-live="polite">
          {/* Precision / Unknown birth-time alerts */}
          {result.report.hasReducedPrecision && (
            <aside className="synastry-precision-banner" aria-label="Precision limitations">
              <h3>Precision Notes</h3>
              <ul>
                {result.report.precisionWarnings.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </aside>
          )}

          {/* 1. Individual Natal Chart Summaries (shown BEFORE relationship analysis) */}
          <section className="synastry-block" aria-labelledby="individual-charts-heading">
            <div className="synastry-block-header">
              <p className="page-eyebrow">Calculated Foundations</p>
              <h2 id="individual-charts-heading" className="section-title">
                Individual Natal Charts
              </h2>
            </div>
            <div className="synastry-summaries-grid">
              <SynastryChartSummary
                chart={result.chartA}
                label={result.report.personALabel}
                accent="gold"
              />
              <SynastryChartSummary
                chart={result.chartB}
                label={result.report.personBLabel}
                accent="lavender"
              />
            </div>
          </section>

          {/* 2. Dual-Chart Synastry Wheel + Interactive Aspect List */}
          <section className="synastry-block" aria-labelledby="synastry-wheel-heading">
            <div className="synastry-block-header">
              <p className="page-eyebrow">Geometric Comparison</p>
              <h2 id="synastry-wheel-heading" className="section-title">
                Dual-Chart Synastry Wheel &amp; Aspect Map
              </h2>
            </div>

            <div className="synastry-filter-bar" role="group" aria-label="Filter aspects by geometry">
              <button
                type="button"
                className={`synastry-filter-pill${aspectFilter === 'all' ? ' is-active' : ''}`}
                onClick={() => setAspectFilter('all')}
              >
                All Aspects ({result.aspects.length})
              </button>
              {SYNASTRY_ASPECTS.map((asp) => {
                const count = result.aspects.filter((a) => a.aspectId === asp.id).length;
                return (
                  <button
                    key={asp.id}
                    type="button"
                    className={`synastry-filter-pill${aspectFilter === asp.id ? ' is-active' : ''}`}
                    onClick={() => setAspectFilter(asp.id)}
                  >
                    <span aria-hidden="true">{asp.symbol}</span> {asp.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="synastry-visual-grid">
              <SynastryWheel
                chartA={result.chartA}
                chartB={result.chartB}
                personALabel={result.report.personALabel}
                personBLabel={result.report.personBLabel}
                aspects={result.aspects}
                activeAspectFilter={aspectFilter}
              />

              <div className="synastry-aspect-list-card">
                <div className="synastry-aspect-list-header">
                  <h3>Cross-Chart Aspect List</h3>
                  <label className="sr-only" htmlFor="synastry-category-filter">
                    Filter aspects by theme
                  </label>
                  <select
                    id="synastry-category-filter"
                    className="synastry-cat-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="all">All Themes</option>
                    {result.report.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.shortLabel} ({cat.aspectCount})
                      </option>
                    ))}
                  </select>
                </div>

                {filteredTableAspects.length === 0 ? (
                  <p className="synastry-empty-copy">
                    No calculated aspects match the selected filter.
                  </p>
                ) : (
                  <div className="synastry-table-scroll">
                    <table className="synastry-aspects-table">
                      <thead>
                        <tr>
                          <th scope="col">{result.report.personALabel}</th>
                          <th scope="col">Aspect</th>
                          <th scope="col">{result.report.personBLabel}</th>
                          <th scope="col">Sep / Orb</th>
                          <th scope="col">Theme</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTableAspects.map((asp) => (
                          <tr key={asp.id}>
                            <td>
                              {asp.bodyASymbol} {asp.bodyA}{' '}
                              <span className="synastry-cell-sub">{asp.bodyASign}</span>
                            </td>
                            <td>
                              <span
                                className="synastry-aspect-badge"
                                style={{ borderColor: asp.color, color: asp.color }}
                              >
                                {asp.aspectSymbol} {asp.aspectName}
                              </span>
                            </td>
                            <td>
                              {asp.bodyBSymbol} {asp.bodyB}{' '}
                              <span className="synastry-cell-sub">{asp.bodyBSign}</span>
                            </td>
                            <td className="synastry-num-cell">
                              {asp.exactSeparation.toFixed(1)}°
                              <span className="synastry-cell-sub">
                                Orb {asp.orb.toFixed(1)}°
                              </span>
                            </td>
                            <td>
                              {SYNASTRY_CATEGORY_MAP[asp.category]?.shortLabel || asp.category}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className="synastry-static-note">
                  Note: Applying/separating motion is not applicable to static natal-to-natal
                  synastry because both birth instants are fixed.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Relationship Overview */}
          <section className="synastry-block" aria-labelledby="synastry-overview-heading">
            <div className="synastry-overview-card">
              <p className="page-eyebrow">Interpretive Synthesis</p>
              <h2 id="synastry-overview-heading" className="section-title">
                Relationship Overview
              </h2>
              <p className="synastry-overview-text">{result.report.overview}</p>

              <div className="synastry-tone-metrics">
                <div className="synastry-metric">
                  <span className="synastry-metric-num">{result.report.toneCounts.harmonious}</span>
                  <span className="synastry-metric-label">Flowing / Supportive</span>
                </div>
                <div className="synastry-metric">
                  <span className="synastry-metric-num">{result.report.toneCounts.blended}</span>
                  <span className="synastry-metric-label">Blended / Conjunctions</span>
                </div>
                <div className="synastry-metric">
                  <span className="synastry-metric-num">{result.report.toneCounts.dynamic}</span>
                  <span className="synastry-metric-label">Dynamic / Mirroring</span>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Seven Core Relationship Domains */}
          <section className="synastry-block" aria-labelledby="synastry-domains-heading">
            <div className="synastry-block-header">
              <p className="page-eyebrow">Thematic Breakdown</p>
              <h2 id="synastry-domains-heading" className="section-title">
                Detailed Relationship Report
              </h2>
            </div>

            <div className="synastry-domains-grid">
              {result.report.categories.map((cat) => (
                <article key={cat.id} className="synastry-domain-card">
                  <header className="synastry-domain-header">
                    <div>
                      <h3>{cat.title}</h3>
                      <p className="synastry-domain-desc">{cat.description}</p>
                    </div>
                    <span className="synastry-count-pill">
                      {cat.aspectCount} {cat.aspectCount === 1 ? 'aspect' : 'aspects'}
                    </span>
                  </header>

                  {cat.precisionNote && (
                    <p className="synastry-domain-precision">{cat.precisionNote}</p>
                  )}

                  <p className="synastry-domain-summary">{cat.summary}</p>

                  {cat.aspects.length > 0 && (
                    <ul className="synastry-domain-aspects">
                      {cat.aspects.slice(0, 4).map((asp) => (
                        <li key={asp.id} className="synastry-domain-aspect-item">
                          <div className="synastry-asp-title">
                            <span style={{ color: asp.color }}>
                              {asp.bodyASymbol} {asp.bodyA} {asp.aspectSymbol}{' '}
                              {asp.bodyBSymbol} {asp.bodyB}
                            </span>
                            <span className="synastry-asp-orb">
                              Orb {asp.orb.toFixed(1)}°
                            </span>
                          </div>
                          <p className="synastry-fact-line">
                            <strong>Astronomy:</strong> {asp.astronomyFact}
                          </p>
                          <p className="synastry-interp-line">
                            <strong>Traditional reading:</strong> {asp.interpretation}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 5. Strengths, Friction Points & Reflective Suggestions */}
          <section className="synastry-block" aria-labelledby="synastry-balance-heading">
            <h2 id="synastry-balance-heading" className="sr-only">
              Strengths, friction points, and reflective suggestions
            </h2>
            <div className="synastry-balance-grid">
              <article className="synastry-balance-card">
                <h3>Natural Strengths</h3>
                {result.report.strengths.length > 0 ? (
                  <ul className="synastry-bullet-list">
                    {result.report.strengths.map((item) => (
                      <li key={item.id}>
                        <strong>{item.heading}</strong>
                        <p>{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="synastry-empty-copy">
                    No tight harmonious or conjunction aspects were found inside the
                    configured orbs.
                  </p>
                )}
              </article>

              <article className="synastry-balance-card">
                <h3>Potential Friction Points</h3>
                {result.report.frictionPoints.length > 0 ? (
                  <ul className="synastry-bullet-list">
                    {result.report.frictionPoints.map((item) => (
                      <li key={item.id}>
                        <strong>{item.heading}</strong>
                        <p>{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="synastry-empty-copy">
                    No tight square or opposition aspects were found inside the configured orbs.
                  </p>
                )}
              </article>
            </div>

            {result.report.reflections.length > 0 && (
              <article className="synastry-reflections-card">
                <h3>Reflective Suggestions</h3>
                <ul className="synastry-reflections-list">
                  {result.report.reflections.map((ref) => (
                    <li key={ref.id}>
                      <span className="synastry-ref-tag">{ref.context}</span>
                      <p>{ref.prompt}</p>
                    </li>
                  ))}
                </ul>
              </article>
            )}
          </section>

          {/* 6. Save-Ready Notice & Editorial Disclaimer */}
          <footer className="synastry-footer-notes">
            <p className="synastry-save-ready-note">
              <strong>Save-ready architecture:</strong> This report is structured for a
              future opt-in <code>{result.report.schemaNotes.table}</code> Supabase table
              (separate from Sun-sign <code>compatibility_reports</code> so no numeric
              score is ever fabricated). Nothing is saved to your browser or uploaded.
            </p>
            <p className="synastry-disclaimer">
              <strong>Interpretive disclaimer:</strong> Astronomical separations are
              calculated locally using tropical ecliptic longitudes from{' '}
              <code>astronomy-engine</code>. All relationship interpretations represent
              traditional astrology-inspired symbolism for self-reflection and
              conversation—never scientific validation or predictions of marriage,
              compatibility guarantees, fidelity, fertility, lifespan, or future outcomes.
            </p>
          </footer>
        </div>
      )}
    </div>
  );
}
