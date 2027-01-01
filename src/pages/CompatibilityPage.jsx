import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import ZodiacGlyph from '../components/ZodiacGlyph.jsx';
import ScoreRing from '../components/ScoreRing.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { localizeCompatibility } from '../i18n/readings/compatTranslations.js';
import { getElementLabel, getSignLabel } from '../i18n/readings/zodiacLabels.js';

export default function CompatibilityPage() {
  const navigate = useNavigate();
  const { activeChart } = useCosmic();
  const { saveCompatibility } = useUserData();
  const { lang, t } = useLanguage();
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
        err?.message || 'Please select two valid zodiac signs.'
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
        description="Explore zodiac compatibility for all 78 Sun-sign pairings, with optional Moon and Rising layers from your Birth Chart."
        path="/compatibility"
      />
      <section className="page-hero" aria-labelledby="compat-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">{t('compat.eyebrow')}</p>
        <h1 id="compat-heading" className="page-title">
          {t('compat.title')}
        </h1>
        <p className="page-subtitle">
          {t('compat.subtitle')}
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
              {t('compat.yourSign')}
            </label>
            <select
              id="compat-sign-one"
              className="cosmic-select"
              value={firstSign}
              onChange={(e) => setFirstSign(e.target.value)}
            >
              {ZODIAC_SIGNS.map((sign) => (
                <option key={sign.id} value={sign.id}>
                  {getSignLabel(sign.id, lang)} ({getElementLabel(sign.element, lang)} · {sign.dateRange})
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
              {t('compat.theirSign')}
            </label>
            <select
              id="compat-sign-two"
              className="cosmic-select"
              value={secondSign}
              onChange={(e) => setSecondSign(e.target.value)}
            >
              {ZODIAC_SIGNS.map((sign) => (
                <option key={sign.id} value={sign.id}>
                  {getSignLabel(sign.id, lang)} ({getElementLabel(sign.element, lang)} · {sign.dateRange})
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeChart && (
          <div className="compat-profile-extras">
            <p className="compat-extras-title">
              {t('compatExtra.optionalLayerTitle')}
            </p>
            <div className="compat-extras-grid">
              <div>
                <label htmlFor="compat-partner-moon" className="field-label">
                  {t('compatExtra.theirMoon')}
                </label>
                <select
                  id="compat-partner-moon"
                  className="cosmic-select"
                  value={partnerMoon}
                  onChange={(e) => setPartnerMoon(e.target.value)}
                >
                  <option value="">{t('compatExtra.notProvided')}</option>
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={`pm-${sign.id}`} value={sign.id}>
                      {getSignLabel(sign.id, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="compat-partner-rising" className="field-label">
                  {t('compatExtra.theirRising')}
                </label>
                <select
                  id="compat-partner-rising"
                  className="cosmic-select"
                  value={partnerRising}
                  onChange={(e) => setPartnerRising(e.target.value)}
                >
                  <option value="">{t('compatExtra.notProvided')}</option>
                  {ZODIAC_SIGNS.map((sign) => (
                    <option key={`pr-${sign.id}`} value={sign.id}>
                      {getSignLabel(sign.id, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="primary-cosmic-btn">
          {t('compat.discoverBtn')}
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

      {result && (() => {
        const displayResult = localizeCompatibility(result, lang);
        return (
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
                <span className="pair-sign-name">{getSignLabel(result.signs[0].id, lang)}</span>
                <span className="pair-sign-meta">
                  {getElementLabel(result.signs[0].element, lang)} · {result.signs[0].modality}
                </span>
              </div>

              <div className="pair-center-score">
                <ScoreRing
                  score={result.scores.overall}
                  label={t('compat.overall')}
                  size={136}
                  accent="var(--accent-gold)"
                />
                <span className="score-label-badge">{displayResult.scoreLabel}</span>
              </div>

              <div className="pair-sign">
                <div className="glyph-medallion glyph-medallion-lg">
                  <ZodiacGlyph
                    id={result.signs[1].id}
                    name={result.signs[1].name}
                    className="zodiac-glyph"
                  />
                </div>
                <span className="pair-sign-name">{getSignLabel(result.signs[1].id, lang)}</span>
                <span className="pair-sign-meta">
                  {getElementLabel(result.signs[1].element, lang)} · {result.signs[1].modality}
                </span>
              </div>
            </div>

            <div className="compat-aspect-strip">
              <span className="meta-pill">
                {t('compatExtra.aspectLabel')}: {result.aspect.name} ({result.aspect.angle})
              </span>
              <span className="meta-pill">{t('compatExtra.themeLabel')}: {displayResult.aspect.theme}</span>
              {result.sharedRuler && (
                <span className="meta-pill">
                  {t('compatExtra.sharedRuler')}: {result.sharedRuler}
                </span>
              )}
            </div>

            <h2 id="compat-result-heading" className="compat-summary">
              {displayResult.summary}
            </h2>
            <p className="compat-modality-note">{displayResult.modalityNote}</p>

            <div className="subscores-grid">
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.love}
                  label={t('compat.love')}
                  size={96}
                  accent="#d9956e"
                />
                <h3>{t('compat.love')}</h3>
              </div>
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.friendship}
                  label={t('compat.friendship')}
                  size={96}
                  accent="var(--accent-lavender)"
                />
                <h3>{t('compat.friendship')}</h3>
              </div>
              <div className="subscore-card">
                <ScoreRing
                  score={result.scores.communication}
                  label={t('compat.communication')}
                  size={96}
                  accent="#7eb2cf"
                />
                <h3>{t('compat.communication')}</h3>
              </div>
            </div>
          </div>

          <div className="compat-details-grid">
            <article className="insight-card">
              <h3 className="insight-title">{t('compat.strengths')}</h3>
              <ul className="insight-list">
                {displayResult.strengths.map((item, idx) => (
                  <li key={`str-${idx}`}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="insight-card">
              <h3 className="insight-title">{t('compat.challenges')}</h3>
              <ul className="insight-list">
                {displayResult.challenges.map((item, idx) => (
                  <li key={`chal-${idx}`}>{item}</li>
                ))}
              </ul>
            </article>

            <article className="insight-card insight-card-wide">
              <h3 className="insight-title">{t('compat.advice')}</h3>
              <p className="insight-advice">{displayResult.advice}</p>
            </article>
          </div>

          <div className="feature-save-row compat-save-row">
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={handleSaveReport}
              disabled={savingReport}
            >
              {savingReport ? t('common.saving') : t('compat.saveReport')}
            </button>
            {saveFeedback && (
              <p className="feature-save-feedback" role="status">
                {saveFeedback}
              </p>
            )}
          </div>

          {extendedComparison && (
            <section className="table-card compat-extended-card" aria-label="Birth chart compatibility layers">
              <h3 className="insight-title">{t('compatExtra.layersTitle')}</h3>
              <div className="compat-layers-grid">
                <div className="layer-box">
                  <span className="upcoming-label">{t('compatExtra.moonSynergy')}</span>
                  {extendedComparison.moonComparison ? (
                    <>
                      <strong>
                        {extendedComparison.moonComparison.scores.overall}/100 ·{' '}
                        {getSignLabel(extendedComparison.moonComparison.signs[0].id, lang)} &amp;{' '}
                        {getSignLabel(extendedComparison.moonComparison.signs[1].id, lang)}
                      </strong>
                      <p>{localizeCompatibility(extendedComparison.moonComparison, lang).summary}</p>
                    </>
                  ) : extendedComparison.userMoonUncertain ? (
                    <p>{t('compatExtra.userMoonUncertain')}</p>
                  ) : (
                    <p>{t('compatExtra.selectTheirMoon')}</p>
                  )}
                </div>

                <div className="layer-box">
                  <span className="upcoming-label">{t('compatExtra.risingSynergy')}</span>
                  {extendedComparison.risingComparison ? (
                    <>
                      <strong>
                        {extendedComparison.risingComparison.scores.overall}/100 ·{' '}
                        {getSignLabel(extendedComparison.risingComparison.signs[0].id, lang)} &amp;{' '}
                        {getSignLabel(extendedComparison.risingComparison.signs[1].id, lang)}
                      </strong>
                      <p>{localizeCompatibility(extendedComparison.risingComparison, lang).summary}</p>
                    </>
                  ) : extendedComparison.userRisingMissing ? (
                    <p>{t('compatExtra.addBirthTimeRising')}</p>
                  ) : (
                    <p>{t('compatExtra.selectTheirRising')}</p>
                  )}
                </div>

                <div className="layer-box">
                  <span className="upcoming-label">{t('compatExtra.venusMarsLabel')}</span>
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
                      {t('compatExtra.synastryLinkText')}
                    </Link>
                  </p>
                </div>
              </div>
            </section>
          )}

          <p className="feature-disclaimer">{displayResult.disclaimer}</p>
        </section>
        );
      })()}
    </div>
  );
}
