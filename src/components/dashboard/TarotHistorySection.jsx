import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatApiReadingDate } from '../../utils/dateUtils.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function TarotHistorySection({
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
    setFeedback({ type: 'success', text: 'Tarot reading removed.' });
  };

  return (
    <article className="space-card" id="section-tarot" aria-labelledby="tarot-history-heading">
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">{t('dashExtra.cardArchiveEyebrow')}</p>
          <h2 id="tarot-history-heading" className="space-card-title">
            {t('space.tarotTitle')}
          </h2>
        </div>
        <Link to="/tarot" className="text-arrow-link">
          {t('dashExtra.drawToday')}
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
          <span className="space-empty-star" aria-hidden="true">✦</span>
          <h3>{t('dash.noTarot')}</h3>
          <p>{t('dashExtra.emptyTarotCopy')}</p>
          <Link to="/tarot" className="secondary-cosmic-btn">
            {t('nav.tarot')}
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
                      {item.cardName}{' '}
                      <span className="record-badge">{item.orientation}</span>
                    </strong>
                    <span className="space-record-meta">
                      {formatApiReadingDate(item.drawDate)}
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
                      aria-label={`Delete saved ${item.cardName} reading`}
                    >
                      {deletingId === item.id ? t('common.deleting') : t('common.delete')}
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div className="space-record-body">
                    <p>{item.interpretation}</p>
                    {item.reflection && (
                      <p className="space-record-sub">
                        <strong>{t('dashExtra.reflectionLabel')}:</strong> {item.reflection}
                      </p>
                    )}
                    {item.affirmation && (
                      <p className="space-record-sub">
                        <em>&ldquo;{item.affirmation}&rdquo;</em>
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
