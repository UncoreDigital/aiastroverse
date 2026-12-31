import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import ZodiacGlyph from '../components/ZodiacGlyph.jsx';
import ScoreRing from '../components/ScoreRing.jsx';

export default function CompatibilityPage() {
  const navigate = useNavigate();
  const { activeChart } = useCosmic();
  const { saveCompatibility } = useUserData();
  const [firstSign, setFirstSign] = useState(
    () => activeChart?.bigThree?.sun?.signId || 'aries'
  );
  const [secondSign, setSecondSign] = useState('leo');
  const [partnerMoon, setPartnerMoon] = useState('');
  const [partnerRising, setPartnerRising] = useState('');
  const [result, setResult] = useState(null);
  const [extendedComparison, setExtendedComparison] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [savingReport, setSavingReport] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const handleSaveReport = async () => {
    if (!result || savingReport) return;
    setSavingReport(true);
    setSaveFeedback('');
    const { error } = await saveCompatibility(result);
    setSavingReport(false);
    setSaveFeedback(
      error || 'Compatibility report saved to My Cosmic Space.'
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    try {
      const calculated = calculateCompatibility(firstSign, secondSign);
      setResult(calculated);

      if (activeChart) {
        const userMoon = activeChart.bigThree.moon;
        const userRising = activeChart.bigThree.ascendant;
        const moonComparison =
          partnerMoon && userMoon && !userMoon.signUncertain
            ? calculateCompatibility(userMoon.signId, partnerMoon)
            : null;
        const risingComparison =
          partnerRising && userRising
            ? calculateCompatibility(userRising.signId, partnerRising)
            : null;

        setExtendedComparison({
          sunMatch: calculateCompatibility(
            activeChart.bigThree.sun.signId,
            secondSign
          ),
          moonComparison,
          risingComparison,
          userMoonUncertain: Boolean(userMoon?.signUncertain),
          userRisingMissing: !userRising,
          userVenus: activeChart.placementMap.venus,
          userMars: activeChart.placementMap.mars,
        });
      } else {
        setExtendedComparison(null);
      }

      setValidationError(null);
    } catch (err) {
      setValidationError(
        err?.message || 'Please select two valid Western zodiac signs.'
      );
      setResult(null);
      setExtendedComparison(null);
    }
  };

  const handleSwap = () => {
    setFirstSign(secondSign);
    setSecondSign(firstSign);
    if (result) {
      setResult(calculateCompatibility(secondSign, firstSign));
    }
  };

  return (
    <div className="feature-page container">
      <PageMeta
        title="Zodiac Compatibility"
        description="Explore deterministic Western zodiac compatibility for all 78 Sun-sign pairings, with optional Moon and Rising layers from your Cosmic Profile."
        path="/compatibility"
      />
      <section className="page-hero" aria-labelledby="compat-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Astrological Synergy</p>
        <h1 id="compat-heading" className="page-title">
          Zodiac Compatibility
        </h1>
        <p className="page-subtitle">
          Explore the cosmic chemistry between any two sun signs—including
          same-sign pairings—through elements, modalities, and classical aspects.
        </p>
      </section>

      <form
        className="compat-form"
        onSubmit={handleSubmit}
        aria-label="Select two zodiac signs to compare"
      >
        <div className="compat-selectors">
          <div className="compat-field">
            <label htmlFor="compat-sign-one" className="field-label">
              Your Sign
            </label>
            <select
              id="compat-sign-one"
              className="cosmic-select"
              value={firstSign}
              onChange={(e) => setFirstSign(e.target.value)}
            >
              {ZODIAC_SIGNS.map((sign) => (
                <option key={sign.id} value={sign.id}>
                  {sign.name} ({sign.element} · {sign.dateRange})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="swap-btn"
            onClick={handleSwap}
            aria-label="Swap selected signs"
            title="Swap signs"
          >
            ⇄
          </button>

          <div className="compat-field">
            <label htmlFor="compat-sign-two" className="field-label">
              Their Sign
            </label>
            <select
              id="compat-sign-two"
              className="cosmic-select"
              value={secondSign}
              onChange={(e) => setSecondSign(e.target.value)}
            >
              {ZODIAC_SIGNS.map((sign) => (
                <option key={sign.id} value={sign.id}>
                  {sign.name} ({sign.element} · {sign.dateRange})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeChart && (
          <div className="compat-profile-extras">
            <p className="compat-extras-title">
              Optional Birth-Chart Layer (using your Cosmic Profile)
            </p>
            <div className="compat-extras-grid">
              <div>
                <label htmlFor="compat-partner-moon" className="field-label">
                  Their Moon Sign (Optional)
                </label>
                <select
                  id="compat-partner-moon"
                  className="cosmic-select"
                  value={partnerMoon}
                  onChange={(e) => setPartnerMoon(e.target.value)}
                >
                  <option value="">Not provided</option>
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={`pm-${sign.id}`} value={sign.id}>
                      {sign.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="compat-partner-rising" className="field-label">
                  Their Rising Sign (Optional)
                </label>
                <select
                  id="compat-partner-rising"
                  className="cosmic-select"
                  value={partnerRising}
                  onChange={(e) => setPartnerRising(e.target.value)}
                >
                  <option value="">Not provided</option>
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={`pr-${sign.id}`} value={sign.id}>
                      {sign.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="primary-cosmic-btn">
          Discover Compatibility
        </button>

        {!activeChart && (
          <p className="compat-profile-hint">
            Have birth details?{' '}
            <button
              type="button"
              className="inline-link-btn"
              onClick={() => navigate('/birth-chart')}
            >
              Create My Cosmic Profile
            </button>{' '}
            to add Moon &amp; Rising compatibility layers.
          </p>
        )}

        {validationError && (
          <p className="form-error" role="alert">
            {validationError}
          </p>
        )}
      </form>

      {result && (
        <section
          className="compat-results"
          aria-live="polite"
          aria-labelledby="compat-result-heading"
        >
          <div className="compat-overview-card">
            <div className="compat-pair-header">
              <div className="pair-sign">
                <div className="glyph-medallion glyph-medallion-lg">
                  <ZodiacGlyph
                    id={result.signs[0].id}
                    name={result.signs[0].name}
                    className="zodiac-glyph"
                  />
                </div>
                <span className="pair-sign-name">{result.signs[0].name}</span>
                <span className="pair-sign-meta">
                  {result.signs[0].element} · {result.signs[0].modality}
                </span>
              </div>

              <div className="pair-center-score">
                <ScoreRing
                  score={result.scores.overall}
                  label="Overall compatibility"
                  size={136}
                  accent="var(--accent-gold)"
                />
                <span className="score-label-badge">{result.scoreLabel}</span>
              </div>

              <div className="pair-sign">
                <div className="glyph-medallion glyph-medallion-lg">
                  <ZodiacGlyph
                    id={result.signs[1].id}
                    name={result.signs[1].name}
                    className="zodiac-glyph"
                  />
                </div>
                <span className="pair-sign-name">{result.signs[1].name}</span>
                <span className="pair-sign-meta">
                  {result.signs[1].element} · {result.signs[1].modality}
                </span>
              </div>
            </div>

            <div className="compat-aspect-strip">
              <span className="meta-pill">
                Aspect: {result.aspect.name} ({result.aspect.angle})
              </span>
              <span className="meta-pill">Theme: {result.aspect.theme}</span>
              {result.sharedRuler && (
                <span className="meta-pill">
                  Shared Ruler: {result.sharedRuler}
                </span>
              )}
            </div>

            <h2 id="compat-result-heading" className="compat-summary">
              {result.summary}
            </h2>
            <p className="compat-modality-note">{result.modalityNote}</p>

            <div className="subscores-grid">
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.love}
                  label="Love compatibility"
                  size={96}
                  accent="#d9956e"
                />
                <h3>Love</h3>
              </div>
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.friendship}
                  label="Friendship compatibility"
                  size={96}
                  accent="var(--accent-lavender)"
                />
                <h3>Friendship</h3>
              </div>
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.communication}
                  label="Communication compatibility"
                  size={96}
                  accent="#7eb2cf"
                />
                <h3>Communication</h3>
              </div>
            </div>
          </div>

          <div className="compat-details-grid">
            <article className="insight-card">
              <h3 className="insight-title">Strengths of This Pairing</h3>
              <ul className="insight-list">
                {result.strengths.map((item, idx) => (
                  <li key={`str-${idx}`}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="insight-card">
              <h3 className="insight-title">Potential Challenges</h3>
              <ul className="insight-list">
                {result.challenges.map((item, idx) => (
                  <li key={`chal-${idx}`}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="insight-card insight-card-wide">
              <h3 className="insight-title">Cosmic Advice</h3>
              <p className="insight-advice">{result.advice}</p>
            </article>
          </div>

          <div className="feature-save-row compat-save-row">
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={handleSaveReport}
              disabled={savingReport}
            >
              {savingReport ? 'Saving report…' : 'Save Report'}
            </button>
            {saveFeedback && (
              <p className="feature-save-feedback" role="status">
                {saveFeedback}
              </p>
            )}
          </div>

          {extendedComparison && (
            <section className="table-card compat-extended-card" aria-label="Birth chart compatibility layers">
              <h3 className="insight-title">Personalised Chart Layers</h3>
              <div className="compat-layers-grid">
                <div className="layer-box">
                  <span className="upcoming-label">Moon-Sign Synergy</span>
                  {extendedComparison.moonComparison ? (
                    <>
                      <strong>
                        {extendedComparison.moonComparison.scores.overall}/100 ·{' '}
                        {extendedComparison.moonComparison.signs[0].name} &amp;{' '}
                        {extendedComparison.moonComparison.signs[1].name}
                      </strong>
                      <p>{extendedComparison.moonComparison.summary}</p>
                    </>
                  ) : extendedComparison.userMoonUncertain ? (
                    <p>Your Moon sign is uncertain without a birth time.</p>
                  ) : (
                    <p>Select their Moon sign above to compare emotional compatibility.</p>
                  )}
                </div>

                <div className="layer-box">
                  <span className="upcoming-label">Rising-Sign Synergy</span>
                  {extendedComparison.risingComparison ? (
                    <>
                      <strong>
                        {extendedComparison.risingComparison.scores.overall}/100 ·{' '}
                        {extendedComparison.risingComparison.signs[0].name} &amp;{' '}
                        {extendedComparison.risingComparison.signs[1].name}
                      </strong>
                      <p>{extendedComparison.risingComparison.summary}</p>
                    </>
                  ) : extendedComparison.userRisingMissing ? (
                    <p>Add your birth time in My Cosmic Profile to unlock Rising comparisons.</p>
                  ) : (
                    <p>Select their Rising sign above to compare outward rhythm.</p>
                  )}
                </div>

                <div className="layer-box">
                  <span className="upcoming-label">Venus &amp; Mars (Your Profile)</span>
                  <p>
                    Your Venus in{' '}
                    <strong>
                      {extendedComparison.userVenus?.signUncertain
                        ? 'uncertain sign'
                        : extendedComparison.userVenus?.signName}
                    </strong>{' '}
                    and Mars in{' '}
                    <strong>
                      {extendedComparison.userMars?.signUncertain
                        ? 'uncertain sign'
                        : extendedComparison.userMars?.signName}
                    </strong>
                    . For full two-chart Venus, Mars, and planetary aspect
                    synastry,{' '}
                    <Link to="/synastry" className="legal-inline-link">
                      compare both birth charts in Synastry →
                    </Link>
                  </p>
                </div>
              </div>
            </section>
          )}

          <p className="feature-disclaimer">{result.disclaimer}</p>
        </section>
      )}
    </div>
  );
}
