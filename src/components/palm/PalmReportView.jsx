import { useState } from 'react';
import PalmAnnotatedCanvas from './PalmAnnotatedCanvas.jsx';

export default function PalmReportView({
  analysis,
  imageUrl,
  isPersistenceConfigured,
  onSave,
  onReset,
}) {
  const [viewMode, setViewMode] = useState('annotated'); // 'annotated' | 'original'
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [showMounts, setShowMounts] = useState(true);

  const [saveReadingConsent, setSaveReadingConsent] = useState(false);
  const [savePhotoConsent, setSavePhotoConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);

  const { interpretation, qualityReport, detection } = analysis;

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
          <p className="page-eyebrow">
            {analysis.selectedHand === 'left' ? 'Left Hand' : 'Right Hand'} ·
            Experimental Analysis
          </p>
          <h2 id="palm-report-heading" className="section-title">
            Your Palm Reading Report
          </h2>
        </div>

        <button type="button" className="secondary-cosmic-btn" onClick={onReset}>
          Read Another Photo
        </button>
      </div>

      {/* Image Comparison & Overlay Controls */}
      <div className="palm-visual-grid">
        <div className="palm-image-card">
          <div className="palm-image-toolbar">
            <button
              type="button"
              className={`filter-tab ${viewMode === 'annotated' ? 'is-active' : ''}`}
              onClick={() => setViewMode('annotated')}
            >
              Annotated View
            </button>
            <button
              type="button"
              className={`filter-tab ${viewMode === 'original' ? 'is-active' : ''}`}
              onClick={() => setViewMode('original')}
            >
              Original Photo
            </button>
          </div>

          {viewMode === 'annotated' ? (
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

          {viewMode === 'annotated' && (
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
          <h3 className="insight-title">Detection Summary</h3>
          <dl className="palm-meta-grid">
            <div>
              <dt>Confirmed Hand</dt>
              <dd>
                {analysis.selectedHand === 'left' ? 'Left' : 'Right'}
                {detection.manualConfirmation ? ' (manual)' : ''}
              </dd>
            </div>
            <div>
              <dt>Detected Hand</dt>
              <dd>
                {detection.anatomicalHand
                  ? `${detection.anatomicalHand} (${Math.round(
                      (detection.detectionScore || 0) * 100
                    )}%)`
                  : 'Confirmed manually'}
              </dd>
            </div>
            <div>
              <dt>Input Source</dt>
              <dd>
                {detection.sourceType === 'front_camera'
                  ? 'Front camera (raw unmirrored frame)'
                  : detection.sourceType === 'rear_camera'
                  ? 'Rear camera (unmirrored frame)'
                  : detection.sourceType === 'upload'
                  ? detection.pixelsMirrored
                    ? 'Uploaded photo (flipped)'
                    : 'Uploaded photo'
                  : 'Camera frame'}
              </dd>
            </div>
            <div>
              <dt>Principal Lines Found</dt>
              <dd>
                {interpretation.detectedCount} of {interpretation.totalEvaluated}
              </dd>
            </div>
            <div>
              <dt>Lighting / Focus</dt>
              <dd>
                {qualityReport.lightingStatus} / {qualityReport.sharpnessStatus}
              </dd>
            </div>
            {detection.exifOrientation ? (
              <div>
                <dt>EXIF Orientation</dt>
                <dd>Tag {detection.exifOrientation} (normalized)</dd>
              </div>
            ) : null}
          </dl>

          {qualityReport.issues?.length > 0 && (
            <div className="partial-warning" role="status">
              {qualityReport.issues.join(' ')}
            </div>
          )}

          <p className="palm-overall-summary">{interpretation.overallSummary}</p>

          <p className="palm-method-note">
            <strong>Method disclosure:</strong> Landmarks extracted locally via{' '}
            <code>MediaPipe HandLandmarker (Apache-2.0)</code>. Crease tracing
            uses our experimental classical ridge pipeline (<code>{analysis.metadata.lineMethod}</code>
            ). Qualitative labels (<em>low / moderate / high</em>) are non-calibrated
            experimental estimates.
          </p>
        </div>
      </div>

      {/* Detected Principal Lines */}
      {interpretation.interpretedLines.length > 0 && (
        <div className="palm-lines-section">
          <h3 className="insight-title">Detected Principal Lines</h3>
          <div className="palm-lines-grid">
            {interpretation.interpretedLines.map((line) => (
              <article key={line.id} className="palm-line-card">
                <div className="palm-line-top">
                  <h4>{line.name}</h4>
                  <span className="record-badge">
                    {line.confidenceLabel} estimate
                  </span>
                </div>
                <p className="palm-line-theme">{line.theme}</p>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Physical Observation</span>
                  <p>{line.physicalObservation}</p>
                </div>
                <div className="palm-layer-block">
                  <span className="palm-layer-label">Traditional Interpretation</span>
                  <p>{line.traditionalInterpretation}</p>
                </div>
                <p className="palm-uncertainty-note">{line.uncertaintyNote}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Undetected Features (Never fabricated!) */}
      {interpretation.undetectedLines.length > 0 && (
        <div className="palm-undetected-card">
          <h3 className="insight-title">Uncertain or Undetected Lines</h3>
          <p className="space-muted-note" style={{ marginBottom: '0.75rem' }}>
            These lines did not pass the minimum continuity and contrast
            thresholds, so no interpretation was generated for them.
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

      {/* Hand Shape & Mount Approximations */}
      <div className="compat-details-grid">
        {interpretation.shapeAnalysis && (
          <article className="insight-card">
            <h3 className="insight-title">
              Hand Shape: {interpretation.shapeAnalysis.name}
            </h3>
            <p className="palm-line-theme">{interpretation.shapeAnalysis.traits}</p>
            <p>{interpretation.shapeAnalysis.traditionalMeaning}</p>
            <p className="space-muted-note" style={{ marginTop: '0.65rem' }}>
              Palm ratio {interpretation.shapeAnalysis.palmRatio} · Middle-finger
              ratio {interpretation.shapeAnalysis.fingerRatio}
            </p>
            <p style={{ marginTop: '0.65rem' }}>
              {interpretation.shapeAnalysis.fingerBalanceNote}
            </p>
          </article>
        )}

        <article className="insight-card">
          <h3 className="insight-title">Major Mount Locations</h3>
          <ul className="insight-list">
            {interpretation.mountNotes.map((m) => (
              <li key={m.id}>{m.description}</li>
            ))}
          </ul>
          <p className="space-muted-note" style={{ marginTop: '0.75rem' }}>
            Mount coordinates are mapped from 2D landmarks only; photograph depth
            cannot reliably measure mount fullness.
          </p>
        </article>
      </div>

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
