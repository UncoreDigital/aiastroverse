import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatApiReadingDate } from '../../utils/dateUtils.js';

export default function SavedHoroscopesSection({
  items,
  isPersistenceConfigured,
  onDelete,
}) {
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
    setFeedback({ type: 'success', text: 'Saved horoscope removed.' });
  };

  return (
    <article className="space-card" id="section-horoscopes" aria-labelledby="saved-horoscopes-heading">
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">Daily Archive</p>
          <h2 id="saved-horoscopes-heading" className="space-card-title">
            Saved Horoscopes
          </h2>
        </div>
        <Link to="/horoscope" className="text-arrow-link">
          Browse today →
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
          <span className="space-empty-star" aria-hidden="true">✧</span>
          <h3>No saved horoscopes yet</h3>
          <p>Save any daily reading from the horoscope page to revisit it later.</p>
          <Link to="/horoscope" className="secondary-cosmic-btn">
            Read Daily Horoscopes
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
                    <strong>{item.signName}</strong>
                    <span className="space-record-meta">
                      {formatApiReadingDate(item.readingDate)} · {item.source}
                    </span>
                  </div>
                  <div className="space-record-actions">
                    <button
                      type="button"
                      className="inline-link-btn"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? 'Hide' : 'Open'}
                    </button>
                    <button
                      type="button"
                      className="record-delete-btn"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id || !isPersistenceConfigured}
                      aria-label={`Delete saved ${item.signName} horoscope for ${item.readingDate}`}
                    >
                      {deletingId === item.id ? 'Removing…' : 'Delete'}
                    </button>
                  </div>
                </div>
                {isExpanded && (
                  <div className="space-record-body">
                    <p>{item.horoscopeText}</p>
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
