import { useState } from 'react';
import PalmAnnotatedCanvas from './PalmAnnotatedCanvas.jsx';
import PalmImprintView from './PalmImprintView.jsx';

export default function PalmReportView({
  analysis,
  imageUrl,
  isPersistenceConfigured,
  onSave,
  onReset,
}) {
  const [viewMode, setViewMode] = useState('imprint'); // 'imprint' | 'annotated' | 'original'
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMounts, setShowMounts] = useState(true);

  const [saveReadingConsent, setSaveReadingConsent] = useState(false);
  const [savePhotoConsent, setSavePhotoConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  const { interpretation, qualityReport } = analysis;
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
        ? 'Reading and private photograph saved to My Cosmic Space.'
        : 'Reading saved to My Cosmic Space (photograph was not uploaded).',
    });
  };

  return (
    <section className="palm-report" aria-labelledby="palm-report-heading">
      <div className="palm-report-header">
        <div>
          <p className="page-eyebrow">Palm Reading</p>
          <h2 id="palm-report-heading" className="section-title">
            Your Reading
          </h2>
        </div>

        <button type="button" className="secondary-cosmic-btn" onClick={onReset}>
          Read Another Photo
        </button>
      </div>

      {/* Primary Hand Imprint & Image Comparison */}
      <div className="palm-visual-grid">
        <div className="palm-image-card palm-imprint-card">
          <div className="palm-image-toolbar" role="tablist" aria-label="Palm visualization mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'imprint'}
              className={`filter-tab ${viewMode === 'imprint' ? 'is-active' : ''}`}
              onClick={() => setViewMode('imprint')}
            >
              Hand Imprint
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'annotated'}
              className={`filter-tab ${viewMode === 'annotated' ? 'is-active' : ''}`}
              onClick={() => setViewMode('annotated')}
            >
              Annotated Photo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'original'}
              className={`filter-tab ${viewMode === 'original' ? 'is-active' : ''}`}
              onClick={() => setViewMode('original')}
            >
              Original
            </button>
          </div>

          {viewMode === 'imprint' ? (
            <PalmImprintView
              analysis={analysis}
              showLandmarks={showLandmarks}
              showMounts={showMounts}
            />
          ) : viewMode === 'annotated' ? (
            <PalmAnnotatedCanvas
              imageUrl={imageUrl}
              analysis={analysis}
              showLandmarks={showLandmarks}
              showMounts={showMounts}
            />
          ) : (
            <img
              src={imageUrl}
              alt="Original captured palm photograph"
              className="palm-annotated-canvas"
            />
          )}

          {(viewMode === 'imprint' || viewMode === 'annotated') && (
            <div className="palm-overlay-toggles">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={showLandmarks}
                  onChange={(e) => setShowLandmarks(e.target.checked)}
                />
                <span>Show hand landmarks</span>
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={showMounts}
                  onChange={(e) => setShowMounts(e.target.checked)}
                />
                <span>Show mount markers</span>
              </label>
            </div>
          )}
        </div>

        <div className="palm-summary-card">
          <h3 className="insight-title">Summary</h3>
          <dl className="palm-meta-grid">
            <div>
              <dt>Hand Type</dt>
              <dd>{interpretation.shapeAnalysis?.name || 'Evaluated'}</dd>
            </div>
            <div>
              <dt>Dominance</dt>
              <dd>
                {analysis.dominantAnswer === 'yes'
                  ? 'Dominant hand'
                  : analysis.dominantAnswer === 'no'
                  ? 'Non-dominant hand'
                  : analysis.dominantHand === 'ambidextrous'
                  ? 'Ambidextrous'
                  : 'Not specified'}
              </dd>
            </div>
            <div>
              <dt>Lines Found</dt>
              <dd>
                {interpretation.detectedCount} clear
                {interpretation.uncertainCount > 0
                  ? `, ${interpretation.uncertainCount} faint`
                  : ''}
              </dd>
            </div>
            <div>
              <dt>Photo Quality</dt>
              <dd>
                {qualityReport.lightingStatus === 'good' && qualityReport.sharpnessStatus === 'good'
                  ? 'Clear'
                  : `${qualityReport.lightingStatus.replace(/_/g, ' ')} / ${qualityReport.sharpnessStatus}`}
              </dd>
            </div>
          </dl>

          {(qualityReport.issues?.length > 0 || interpretation.qualityDowngrade) && (
            <div className="partial-warning" role="status">
              {qualityReport.issues?.length > 0
                ? qualityReport.issues.join(' ')
                : 'Lighting or focus was slightly soft; line confidence was adjusted conservatively.'}
            </div>
          )}

          <p className="palm-overall-summary">{interpretation.overallSummary}</p>
        </div>
      </div>

      {/* Future Scope — forward-looking feature-grounded themes */}
      {interpretation.futureScope?.length > 0 && (
        <section className="palm-lines-section palm-future-scope" aria-labelledby="palm-future-heading">
          <h3 id="palm-future-heading" className="insight-title">Future Scope</h3>
          <div className="palm-lines-grid">
            {interpretation.futureScope.map((item) => (
              <article key={item.id} className="palm-line-card palm-future-card">
                <div className="palm-line-top">
                  <h4>{item.title}</h4>
                  <span className="record-badge">{item.confidence} confidence</span>
                </div>
                <p className="palm-future-text">{item.text}</p>
                <p className="palm-future-basis">Based on: {item.basedOn}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Compositional Multi-Feature Insights */}
      {interpretation.compositionInsights?.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">Feature Synthesis</h3>
          <div className="palm-lines-grid">
            {interpretation.compositionInsights.map((item) => (
              <article key={item.id} className="palm-line-card palm-synthesis-card">
                <div className="palm-line-top">
                  <h4>{item.title}</h4>
                  <span className="record-badge">{item.confidence} confidence</span>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Observation</span>
                  <p>{item.observation}</p>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Meaning</span>
                  <p>{item.traditionalInterpretation}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Individual Hand Geometry Observations */}
      {interpretation.geometryObservations?.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">
            Hand Proportions
            {interpretation.shapeAnalysis ? ` · ${interpretation.shapeAnalysis.name}` : ''}
          </h3>
          <div className="palm-lines-grid">
            {interpretation.geometryObservations.map((item) => (
              <article key={item.id} className="palm-line-card">
                <div className="palm-line-top">
                  <h4>{item.label}</h4>
                  <span className="record-badge">{item.confidence} confidence</span>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Observed</span>
                  <p>{item.observation}</p>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Meaning</span>
                  <p>{item.traditionalInterpretation}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Detected & Uncertain Principal Lines */}
      {interpretation.interpretedLines.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">Major Palm Lines</h3>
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
                    {line.status === 'uncertain' ? ' (Uncertain)' : ''}
                  </h4>
                  <span className="record-badge">
                    {line.confidenceLabel
                      ? `${line.confidenceLabel[0].toUpperCase()}${line.confidenceLabel.slice(1)} Confidence`
                      : 'Low Confidence'}
                  </span>
                </div>
                <p className="palm-line-theme">{line.theme}</p>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Observed</span>
                  <p>{line.observation || line.physicalObservation}</p>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Meaning</span>
                  <p>{line.traditionalInterpretation}</p>
                </div>
                <p className="palm-uncertainty-note">{line.uncertaintyNote}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {analysis.palmSide?.side === 'uncertain' && (
        <div className="space-notice-banner" role="status" style={{ marginBottom: '1rem' }}>
          <strong>Palm-side notice:</strong> {analysis.palmSide.reason}
        </div>
      )}

      {/* Undetected / Not Clearly Visible Features (Never fabricated!) */}
      {interpretation.undetectedLines.length > 0 && (
        <div className="palm-undetected-card">
          <h3 className="insight-title">Not Clearly Visible</h3>
          <p className="space-muted-note" style={{ marginBottom: '0.75rem' }}>
            These creases were hidden, faint, or below continuity thresholds, so no
            interpretation was generated for them.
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
          <summary>View Detailed Dimensionless Measurements</summary>
          <div className="palm-details-content">
            <p className="space-muted-note" style={{ marginBottom: '0.75rem' }}>
              {geoProfile.limitationsNote}
            </p>
            <div className="palm-measure-grid">
              <div>
                <strong>Palm length / width:</strong>{' '}
                {geoProfile.ratios.palmLengthToWidthRatio}
              </div>
              <div>
                <strong>Middle / palm:</strong>{' '}
                {geoProfile.ratios.middleFingerToPalmRatio}
              </div>
              <div>
                <strong>Index / middle:</strong>{' '}
                {geoProfile.ratios.indexToMiddleRatio}
              </div>
              <div>
                <strong>Ring / middle:</strong>{' '}
                {geoProfile.ratios.ringToMiddleRatio}
              </div>
              <div>
                <strong>Pinky / middle:</strong>{' '}
                {geoProfile.ratios.pinkyToMiddleRatio}
              </div>
              <div>
                <strong>Thumb / palm:</strong>{' '}
                {geoProfile.ratios.thumbToPalmRatio}
              </div>
              <div>
                <strong>Thumb spread angle:</strong>{' '}
                {geoProfile.anglesDeg.thumbSpread ?? '—'}°
              </div>
              <div>
                <strong>Total finger splay:</strong>{' '}
                {geoProfile.anglesDeg.totalSpread ?? '—'}°
              </div>
              <div>
                <strong>Index–middle gap:</strong>{' '}
                {geoProfile.adjacentFingerSpacing.indexMiddle}× width ({geoProfile.anglesDeg.indexMiddle ?? '—'}°)
              </div>
              <div>
                <strong>Middle–ring gap:</strong>{' '}
                {geoProfile.adjacentFingerSpacing.middleRing}× width ({geoProfile.anglesDeg.middleRing ?? '—'}°)
              </div>
              <div>
                <strong>Ring–pinky gap:</strong>{' '}
                {geoProfile.adjacentFingerSpacing.ringPinky}× width ({geoProfile.anglesDeg.ringPinky ?? '—'}°)
              </div>
              <div>
                <strong>Profile signature:</strong>{' '}
                <code>{geoProfile.profileSignature}</code>
              </div>
            </div>
          </div>
        </details>
      )}

      {/* Honest Mount Anchor Reference (replaces static 6-paragraph boilerplate) */}
      {interpretation.mountNotes?.length > 0 && (
        <article className="insight-card palm-mounts-card">
          <h3 className="insight-title">Mount Anchor Locations</h3>
          <p className="space-muted-note" style={{ marginBottom: '0.6rem' }}>
            2D landmark markers show the traditional positions of the six major
            mounts ({interpretation.mountNotes.map((m) => m.name.replace('Mount of ', '')).join(', ')}).
            Because a flat photograph lacks depth data, mount fullness is not
            interpreted or assumed.
          </p>
        </article>
      )}

      {/* Explicit Separate Consents for Saving Results & Photograph */}
      <div className="palm-consent-card">
        <h3 className="insight-title">Optional Private Saving</h3>
        <p className="palm-consent-desc">
          Your photograph and analysis were processed strictly on this device.
          Nothing is uploaded unless you explicitly opt in below.
        </p>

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
            <span>
              I consent to saving my <strong>palm reading results</strong> to my
              private account.
            </span>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={savePhotoConsent}
              disabled={savedDone || !saveReadingConsent || !isPersistenceConfigured}
              onChange={(e) => setSavePhotoConsent(e.target.checked)}
            />
            <span>
              Separately, I consent to saving my <strong>palm photograph</strong>{' '}
              in private per-user storage (never public).
            </span>
          </label>
        </div>

        {!isPersistenceConfigured && (
          <p className="space-notice-banner" role="status">
            Supabase is not configured in this environment, so cloud saving and
            private photo storage are currently unavailable. Nothing has been
            saved to localStorage.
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
              ? 'Saved to My Cosmic Space ✓'
              : saving
              ? 'Saving securely…'
              : 'Save Consented Data'}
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

      <p className="feature-disclaimer">{interpretation.disclaimer}</p>
    </section>
  );
}
