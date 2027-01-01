import { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPrivatePalmImageUrl } from '../../services/palmReadingService.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

function formatSavedDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export default function PalmHistorySection({
  items = [],
  isPersistenceConfigured,
  onDelete,
}) {
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState(null);
  const [signedUrls, setSignedUrls] = useState({});
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleToggleOpen = async (item) => {
    if (expandedId === item.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(item.id);

    if (item.imageStoragePath && !signedUrls[item.id] && isPersistenceConfigured) {
      const { url } = await createPrivatePalmImageUrl(item.imageStoragePath, 300);
      if (url) {
        setSignedUrls((prev) => ({ ...prev, [item.id]: url }));
      }
    }
  };

  const handleDelete = async (item) => {
    setFeedback(null);
    setDeletingId(item.id);
    const { error, warning } = await onDelete({
      id: item.id,
      imageStoragePath: item.imageStoragePath,
    });
    setDeletingId(null);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    if (expandedId === item.id) setExpandedId(null);
    setFeedback({
      type: warning ? 'error' : 'success',
      text: warning || 'Palm reading deleted.',
    });
  };

  return (
    <article
      className="space-card space-card-wide"
      id="section-palm-readings"
      aria-labelledby="palm-history-heading"
    >
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">{t('dashExtra.palmArchiveEyebrow')}</p>
          <h2 id="palm-history-heading" className="space-card-title">
            {t('space.palmTitle')}
          </h2>
        </div>
        <Link to="/palm-reading" className="text-arrow-link">
          {t('dashExtra.newReading')}
        </Link>
      </div>

      {feedback && (
        <p
          className={feedback.type === 'error' ? 'field-error' : 'space-success-text'}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          style={{ marginBottom: '0.75rem' }}
        >
          {feedback.text}
        </p>
      )}

      {items.length === 0 ? (
        <div className="space-empty-state">
          <span className="space-empty-star" aria-hidden="true">✋</span>
          <h3>{t('dash.noPalm')}</h3>
          <p>
            {t('dashExtra.emptyPalmCopy')}
          </p>
          <Link to="/palm-reading" className="secondary-cosmic-btn">
            {t('nav.palmReader')}
          </Link>
        </div>
      ) : (
        <ul className="space-record-list">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            const detectedLines = (item.detectedFeatures?.lines || []).filter(
              (l) => l.status === 'detected'
            );

            return (
              <li key={item.id} className="space-record-item">
                <div className="space-record-top">
                  <div>
                    <strong>
                      {item.selectedHand === 'left'
                        ? 'Left Hand Reading'
                        : item.selectedHand === 'right'
                        ? 'Right Hand Reading'
                        : 'Hand Reading (Unspecified)'}{' '}
                      <span className="record-badge">
                        {detectedLines.length} lines detected
                      </span>
                      {item.imageStoragePath && (
                        <span className="record-badge">{t('dashExtra.photoSavedBadge')}</span>
                      )}
                    </strong>
                    <span className="space-record-meta">
                      {formatSavedDate(item.createdAt)}
                      {item.detectedFeatures?.handShape?.shapeId
                        ? ` · ${item.detectedFeatures.handShape.shapeId} hand`
                        : ''}
                    </span>
                  </div>

                  <div className="space-record-actions">
                    <button
                      type="button"
                      className="inline-link-btn"
                      onClick={() => handleToggleOpen(item)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? t('common.close') : t('dash.openReport')}
                    </button>
                    <button
                      type="button"
                      className="record-delete-btn"
                      onClick={() => handleDelete(item)}
                      disabled={deletingId === item.id || !isPersistenceConfigured}
                      aria-label={`Delete ${
                        item.selectedHand === 'left' || item.selectedHand === 'right'
                          ? `${item.selectedHand} hand`
                          : 'unspecified hand'
                      } palm reading`}
                    >
                      {deletingId === item.id ? t('common.deleting') : t('common.delete')}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-record-body">
                    <p>{item.interpretation?.overallSummary}</p>
                    {signedUrls[item.id] && (
                      <div className="saved-palm-thumb-wrap">
                        <img
                          src={signedUrls[item.id]}
                          alt={`Private saved ${item.selectedHand} palm photograph`}
                          className="saved-palm-thumb"
                        />
                        <span className="space-muted-note">
                          Loaded via short-lived private signed link.
                        </span>
                      </div>
                    )}
                    {detectedLines.length > 0 && (
                      <p className="space-record-sub">
                        <strong>{t('dashExtra.detectedLabel')}:</strong>{' '}
                        {detectedLines.map((l) => l.name).join(', ')}
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
