import { useMemo, useState } from 'react';
import PalmAnnotatedCanvas from './PalmAnnotatedCanvas.jsx';
import PalmImprintView from './PalmImprintView.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import {
  localizeConfidence,
  localizePalmInterpretation,
  localizePalmLineNames,
  localizeQualityStatus,
} from '../../i18n/readings/palmTranslations.js';

export default function PalmReportView({
  analysis,
  imageUrl,
  isPersistenceConfigured,
  onSave,
  onReset,
}) {
  // Annotated actual palm photograph is ALWAYS the primary visual output.
  const [viewMode, setViewMode] = useState('annotated'); // 'annotated' | 'original' | 'imprint'
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMounts, setShowMounts] = useState(true);

  const [saveReadingConsent, setSaveReadingConsent] = useState(false);
  const [savePhotoConsent, setSavePhotoConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  const { qualityReport } = analysis;
  const { lang, t } = useLanguage();
  const interpretation = useMemo(
    () => localizePalmInterpretation(analysis.interpretation, lang),
    [analysis.interpretation, lang]
  );
  const lineLabels = useMemo(() => localizePalmLineNames(lang), [lang]);
  const geoProfile = interpretation.shapeAnalysis?.geometryProfile || null;

  const handleSaveClick = async () => {
    if (!saveReadingConsent || saving || savedDone) return;
    setSaving(true);
    setSaveFeedback(null);

    const res = await onSave({
      saveReadingConsent,
      savePhotoConsent: saveReadingConsent && savePhotoConsent,
    });

    setSaving(false);
    if (res?.error) {
      setSaveFeedback({ type: 'error', text: res.error });
      return;
    }

    setSavedDone(true);
    setSaveFeedback({
      type: 'success',
      text: savePhotoConsent
        ? t('palmExtra.savedWithPhoto')
        : t('palmExtra.savedReadingOnly'),
    });
  };

  return (
    <section className="palm-report" aria-labelledby="palm-report-heading">
      <div className="palm-report-header">
        <div>
          <p className="page-eyebrow">{t('palm.title')}</p>
          <h2 id="palm-report-heading" className="section-title">
            {t('palm.yourReading')}
          </h2>
        </div>

        <button type="button" className="secondary-cosmic-btn" onClick={onReset}>
          {t('palm.readAnother')}
        </button>
      </div>

      {/* Primary Annotated Palm Photograph & Summary */}
      <div className="palm-visual-grid">
        <div className="palm-image-card palm-imprint-card">
          <div className="palm-image-toolbar" role="tablist" aria-label={t('palm.title')}>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'annotated'}
              className={`filter-tab ${viewMode === 'annotated' ? 'is-active' : ''}`}
              onClick={() => setViewMode('annotated')}
            >
              {t('palm.annotatedTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'original'}
              className={`filter-tab ${viewMode === 'original' ? 'is-active' : ''}`}
              onClick={() => setViewMode('original')}
            >
              {t('palm.originalTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'imprint'}
              className={`filter-tab ${viewMode === 'imprint' ? 'is-active' : ''}`}
              onClick={() => setViewMode('imprint')}
            >
              {t('palm.imprintTab')}
            </button>
          </div>

          {viewMode === 'annotated' && (
            <>
              <span className="palm-primary-badge">
                {t('palmExtra.annotatedPrimaryBadge')}
              </span>
              <PalmAnnotatedCanvas
                imageUrl={imageUrl}
                analysis={analysis}
                lineLabels={lineLabels}
                showLandmarks={showLandmarks}
                showMounts={showMounts}
              />
              {imageUrl && (
                <div className="palm-secondary-compare">
                  <img
                    src={imageUrl}
                    alt={t('palmExtra.originalPreviewTitle')}
                    className="palm-secondary-thumb"
                  />
                  <div className="palm-secondary-meta">
                    <strong>{t('palmExtra.originalPreviewTitle')}</strong>
                    <span>{t('palmExtra.originalPreviewHint')}</span>
                  </div>
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={() => setViewMode('original')}
                    style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}
                  >
                    {t('palmExtra.viewOriginalBtn')}
                  </button>
                </div>
              )}
            </>
          )}

          {viewMode === 'original' &&
            (imageUrl ? (
              <img
                src={imageUrl}
                alt={t('palmExtra.originalPreviewTitle')}
                className="palm-annotated-canvas"
              />
            ) : (
              <div className="palm-annotated-fallback" role="status">
                <p>{t('palmExtra.annotatedUnavailable')}</p>
              </div>
            ))}

          {viewMode === 'imprint' && (
            <PalmImprintView
              analysis={analysis}
              showLandmarks={showLandmarks}
              showMounts={showMounts}
            />
          )}

          {(viewMode === 'annotated' || viewMode === 'imprint') && (
            <div className="palm-overlay-toggles">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={showLandmarks}
                  onChange={(e) => setShowLandmarks(e.target.checked)}
                />
                <span>{t('palmExtra.landmarksToggle')}</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={showMounts}
                  onChange={(e) => setShowMounts(e.target.checked)}
                />
                <span>{t('palmExtra.mountsToggle')}</span>
              </label>
            </div>
          )}
        </div>

        <div className="palm-summary-card">
          <h3 className="insight-title">{t('palm.summary')}</h3>
          <dl className="palm-meta-grid">
            <div>
              <dt>{t('palmExtra.handTypeLabel')}</dt>
              <dd>{interpretation.shapeAnalysis?.name || '—'}</dd>
            </div>
            <div>
              <dt>{t('palmExtra.dominanceLabel')}</dt>
              <dd>
                {analysis.dominantAnswer === 'yes'
                  ? t('palmExtra.dominantHand')
                  : analysis.dominantAnswer === 'no'
                  ? t('palmExtra.nonDominantHand')
                  : analysis.dominantHand === 'ambidextrous'
                  ? t('palmExtra.ambidextrous')
                  : t('palmExtra.notSpecified')}
              </dd>
            </div>
            <div>
              <dt>{t('palmExtra.linesFoundLabel')}</dt>
              <dd>
                {interpretation.detectedCount} {t('palmExtra.clearWord')}
                {interpretation.uncertainCount > 0
                  ? `, ${interpretation.uncertainCount} ${t('palmExtra.faintWord')}`
                  : ''}
              </dd>
            </div>
            <div>
              <dt>{t('palmExtra.photoQualityLabel')}</dt>
              <dd>
                {qualityReport.lightingStatus === 'good' && qualityReport.sharpnessStatus === 'good'
                  ? t('palmExtra.qualityClear')
                  : `${localizeQualityStatus(qualityReport.lightingStatus, lang)} / ${localizeQualityStatus(qualityReport.sharpnessStatus, lang)}`}
              </dd>
            </div>
          </dl>

          {(qualityReport.issues?.length > 0 || interpretation.qualityDowngrade) && (
            <div className="partial-warning" role="status">
              {lang === 'en' && qualityReport.issues?.length > 0
                ? qualityReport.issues.join(' ')
                : t('palmExtra.qualitySoftWarning')}
            </div>
          )}

          <p className="palm-overall-summary">{interpretation.overallSummary}</p>
        </div>
      </div>

      {/* Future Scope */}
      {interpretation.futureScope?.length > 0 && (
        <section className="palm-lines-section palm-future-scope" aria-labelledby="palm-future-heading">
          <h3 id="palm-future-heading" className="insight-title">{t('palm.futureScope')}</h3>
          <div className="palm-lines-grid">
            {interpretation.futureScope.map((item) => (
              <article key={item.id} className="palm-line-card palm-future-card">
                <div className="palm-line-top">
                  <h4>{item.title}</h4>
                  <span className="record-badge">
                    {localizeConfidence(item.confidence, lang)} {t('palmExtra.confidenceWord')}
                  </span>
                </div>
                <p className="palm-future-text">{item.text}</p>
                <p className="palm-future-basis">
                  {t('palmExtra.basedOn')}: {item.basedOn}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Compositional Multi-Feature Insights */}
      {interpretation.compositionInsights?.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">{t('palm.featureSynthesis')}</h3>
          <div className="palm-lines-grid">
            {interpretation.compositionInsights.map((item) => (
              <article key={item.id} className="palm-line-card palm-synthesis-card">
                <div className="palm-line-top">
                  <h4>{item.title}</h4>
                  <span className="record-badge">
                    {localizeConfidence(item.confidence, lang)} {t('palmExtra.confidenceWord')}
                  </span>
                </div>
                <p>{item.traditionalInterpretation}</p>
                <details className="horoscope-factors-drawer" style={{ marginTop: '0.5rem' }}>
                  <summary>{t('palm.whatWeSpotted')}</summary>
                  <div className="horoscope-factors-body">
                    <p>{item.observation}</p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Individual Hand Geometry Observations */}
      {interpretation.geometryObservations?.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">
            {t('palm.handProportions')}
            {interpretation.shapeAnalysis ? ` · ${interpretation.shapeAnalysis.name}` : ''}
          </h3>
          <div className="palm-lines-grid">
            {interpretation.geometryObservations.map((item) => (
              <article key={item.id} className="palm-line-card">
                <div className="palm-line-top">
                  <h4>{item.label}</h4>
                  <span className="record-badge">
                    {localizeConfidence(item.confidence, lang)} {t('palmExtra.confidenceWord')}
                  </span>
                </div>
                <p>{item.traditionalInterpretation}</p>
                <details className="horoscope-factors-drawer" style={{ marginTop: '0.5rem' }}>
                  <summary>{t('palm.measurement')}</summary>
                  <div className="horoscope-factors-body">
                    <p>{item.observation}</p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Detected & Uncertain Principal Lines */}
      {interpretation.interpretedLines.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">{t('palm.majorLines')}</h3>
          <div className="palm-lines-grid">
            {interpretation.interpretedLines.map((line) => (
              <article
                key={line.id}
                className={`palm-line-card${
                  line.status === 'uncertain' ? ' is-uncertain-line' : ''
                }`}
              >
                <div className="palm-line-top">
                  <h4>
                    {line.name}
                    {line.status === 'uncertain' ? ` (${t('palmExtra.uncertainTag')})` : ''}
                  </h4>
                  <span className="record-badge">
                    {localizeConfidence(line.confidenceLabel || 'low', lang)}{' '}
                    {t('palmExtra.confidenceWord')}
                  </span>
                </div>
                <p className="palm-line-theme">{line.theme}</p>
                <p>{line.traditionalInterpretation}</p>
                <details className="horoscope-factors-drawer" style={{ marginTop: '0.5rem' }}>
                  <summary>{t('palm.lineDetails')}</summary>
                  <div className="horoscope-factors-body">
                    <p>{line.observation || line.physicalObservation}</p>
                    {line.uncertaintyNote && (
                      <p className="palm-uncertainty-note">{line.uncertaintyNote}</p>
                    )}
                  </div>
                </details>
              </article>
            ))}
          </div>
        </div>
      )}

      {analysis.palmSide?.side === 'uncertain' && (
        <div className="space-notice-banner" role="status" style={{ marginBottom: '1rem' }}>
          <strong>{t('palmExtra.palmSideNotice')}</strong>{' '}
          {lang === 'en' ? analysis.palmSide.reason : t('palmExtra.orientationUncertain')}
        </div>
      )}

      {/* Undetected / Not Clearly Visible Features */}
      {interpretation.undetectedLines.length > 0 && (
        <div className="palm-undetected-card">
          <h3 className="insight-title">{t('palm.notVisible')}</h3>
          <p className="space-muted-note" style={{ marginBottom: '0.75rem' }}>
            {t('palmExtra.undetectedIntro')}
          </p>
          <ul className="insight-list">
            {interpretation.undetectedLines.map((item) => (
              <li key={item.id}>
                <strong>{item.name}:</strong> {item.reasonIfMissing}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Optional Detailed Measurements Panel */}
      {geoProfile?.available && (
        <details className="palm-details-drawer">
          <summary>{t('palmExtra.detailedMeasurements')}</summary>
          <div className="palm-details-content">
            <p className="space-muted-note" style={{ marginBottom: '0.75rem' }}>
              {geoProfile.limitationsNote}
            </p>
            <div className="palm-measure-grid">
              <div><strong>{t('palmExtra.mPalmRatio')}:</strong> {geoProfile.ratios.palmLengthToWidthRatio}</div>
              <div><strong>{t('palmExtra.mMiddlePalm')}:</strong> {geoProfile.ratios.middleFingerToPalmRatio}</div>
              <div><strong>{t('palmExtra.mIndexMiddle')}:</strong> {geoProfile.ratios.indexToMiddleRatio}</div>
              <div><strong>{t('palmExtra.mRingMiddle')}:</strong> {geoProfile.ratios.ringToMiddleRatio}</div>
              <div><strong>{t('palmExtra.mPinkyMiddle')}:</strong> {geoProfile.ratios.pinkyToMiddleRatio}</div>
              <div><strong>{t('palmExtra.mThumbPalm')}:</strong> {geoProfile.ratios.thumbToPalmRatio}</div>
              <div><strong>{t('palmExtra.mThumbSpread')}:</strong> {geoProfile.anglesDeg.thumbSpread ?? '—'}°</div>
              <div><strong>{t('palmExtra.mTotalSplay')}:</strong> {geoProfile.anglesDeg.totalSpread ?? '—'}°</div>
              <div><strong>{t('palmExtra.mGapIM')}:</strong> {geoProfile.adjacentFingerSpacing.indexMiddle}× ({geoProfile.anglesDeg.indexMiddle ?? '—'}°)</div>
              <div><strong>{t('palmExtra.mGapMR')}:</strong> {geoProfile.adjacentFingerSpacing.middleRing}× ({geoProfile.anglesDeg.middleRing ?? '—'}°)</div>
              <div><strong>{t('palmExtra.mGapRP')}:</strong> {geoProfile.adjacentFingerSpacing.ringPinky}× ({geoProfile.anglesDeg.ringPinky ?? '—'}°)</div>
              <div><strong>{t('palmExtra.mSignature')}:</strong> <code>{geoProfile.profileSignature}</code></div>
            </div>
          </div>
        </details>
      )}

      {/* Honest Mount Anchor Reference */}
      {interpretation.mountNotes?.length > 0 && (
        <article className="insight-card palm-mounts-card">
          <h3 className="insight-title">{t('palmExtra.mountsTitle')}</h3>
          <p className="space-muted-note" style={{ marginBottom: '0.6rem' }}>
            {t('palmExtra.mountsNote')} ({interpretation.mountNotes.map((m) => m.name.replace('Mount of ', '')).join(', ')})
          </p>
        </article>
      )}

      {/* Explicit Separate Consents for Saving Results & Photograph */}
      <div className="palm-consent-card">
        <h3 className="insight-title">{t('palmExtra.optionalSavingTitle')}</h3>
        <p className="palm-consent-desc">{t('palmExtra.optionalSavingDesc')}</p>

        <div className="palm-consent-checks">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={saveReadingConsent}
              disabled={savedDone || !isPersistenceConfigured}
              onChange={(e) => {
                setSaveReadingConsent(e.target.checked);
                if (!e.target.checked) setSavePhotoConsent(false);
              }}
            />
            <span>{t('palmExtra.consentReading')}</span>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={savePhotoConsent}
              disabled={savedDone || !saveReadingConsent || !isPersistenceConfigured}
              onChange={(e) => setSavePhotoConsent(e.target.checked)}
            />
            <span>{t('palmExtra.consentPhoto')}</span>
          </label>
        </div>

        {!isPersistenceConfigured && (
          <p className="space-notice-banner" role="status">
            {t('palmExtra.persistenceUnavailable')}
          </p>
        )}

        <div className="home-inline-actions" style={{ marginTop: '1rem' }}>
          <button
            type="button"
            className="primary-cosmic-btn"
            onClick={handleSaveClick}
            disabled={
              savedDone ||
              saving ||
              !saveReadingConsent ||
              !isPersistenceConfigured
            }
          >
            {savedDone
              ? t('palmExtra.savedToSpace')
              : saving
              ? t('common.saving')
              : t('palmExtra.saveConsentedBtn')}
          </button>
        </div>

        {saveFeedback && (
          <p
            className={
              saveFeedback.type === 'error' ? 'field-error' : 'space-success-text'
            }
            role={saveFeedback.type === 'error' ? 'alert' : 'status'}
            style={{ marginTop: '0.75rem' }}
          >
            {saveFeedback.text}
          </p>
        )}
      </div>

      <p className="feature-disclaimer">
        {lang === 'en' ? interpretation.disclaimer : t('palm.disclaimer')}
      </p>
    </section>
  );
}
