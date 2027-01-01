import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function CompatibilityReportsSection({
  items,
  isPersistenceConfigured,
  onDelete,
}) {
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleDelete = async (id) => {
    setFeedback(null);
    setDeletingId(id);
    const { error } = await onDelete(id);
    setDeletingId(null);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    if (expandedId === id) setExpandedId(null);
    setFeedback({ type: 'success', text: 'Compatibility report removed.' });
  };

  return (
    <article
      className="space-card space-card-wide"
      id="section-compatibility"
      aria-labelledby="compat-reports-heading"
    >
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">{t('dashExtra.pairingsEyebrow')}</p>
          <h2 id="compat-reports-heading" className="space-card-title">
            {t('space.compatTitle')}
          </h2>
        </div>
        <Link to="/compatibility" className="text-arrow-link">
          {t('dashExtra.newComparison')}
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
          <span className="space-empty-star" aria-hidden="true">◈</span>
          <h3>{t('dash.noCompat')}</h3>
          <p>{t('dashExtra.emptyCompatCopy')}</p>
          <Link to="/compatibility" className="secondary-cosmic-btn">
            {t('nav.compatibility')}
          </Link>
        </div>
      ) : (
        <ul className="space-record-list">
          {items.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <li key={item.id} className="space-record-item">
                <div className="space-record-top">
                  <div>
                    <strong>
                      {item.firstSignName} &amp; {item.secondSignName}{' '}
                      <span className="record-badge">{item.overallScore}/100</span>
                    </strong>
                    <span className="space-record-meta">
                      {item.scoreLabel || 'Saved Report'}
                      {item.loveScore != null ? ` · Love ${item.loveScore}` : ''}
                      {item.friendshipScore != null ? ` · Friendship ${item.friendshipScore}` : ''}
                      {item.communicationScore != null ? ` · Communication ${item.communicationScore}` : ''}
                    </span>
                  </div>
                  <div className="space-record-actions">
                    <button
                      type="button"
                      className="inline-link-btn"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? t('common.close') : t('dash.openReport')}
                    </button>
                    <button
                      type="button"
                      className="record-delete-btn"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id || !isPersistenceConfigured}
                      aria-label={`Delete compatibility report for ${item.firstSignName} and ${item.secondSignName}`}
                    >
                      {deletingId === item.id ? t('common.deleting') : t('common.delete')}
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div className="space-record-body">
                    <p>{item.summary}</p>
                    {item.reportDetails?.advice && (
                      <p className="space-record-sub">
                        <strong>{t('dashExtra.adviceLabel')}:</strong> {item.reportDetails.advice}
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
