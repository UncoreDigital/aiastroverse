import { useEffect, useState } from 'react';

function formatAccountDate(isoString) {
  if (!isoString) return 'Unavailable';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unavailable';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function ProfileSection({
  displayName,
  email,
  accountCreatedAt,
  isPersistenceConfigured,
  onSaveDisplayName,
}) {
  const [nameInput, setNameInput] = useState(displayName || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setNameInput(displayName || '');
  }, [displayName]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    const trimmed = nameInput.trim();
    if (trimmed.length > 80) {
      setFeedback({ type: 'error', text: 'Display name must be 80 characters or fewer.' });
      return;
    }

    setSaving(true);
    const { error } = await onSaveDisplayName(trimmed);
    setSaving(false);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    setFeedback({ type: 'success', text: 'Display name updated.' });
  };

  return (
    <article className="space-card" id="section-profile" aria-labelledby="profile-section-heading">
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">Identity</p>
          <h2 id="profile-section-heading" className="space-card-title">
            My Profile
          </h2>
        </div>
      </div>

      <dl className="profile-meta-list">
        <div>
          <dt>Authenticated Email</dt>
          <dd>{email || 'Not available'}</dd>
        </div>
        <div>
          <dt>Account Created</dt>
          <dd>{formatAccountDate(accountCreatedAt)}</dd>
        </div>
      </dl>

      <form className="space-inline-form" onSubmit={handleSubmit}>
        <label htmlFor="space-display-name" className="field-label">
          Display Name
        </label>
        <div className="space-input-action-row">
          <input
            id="space-display-name"
            type="text"
            className="cosmic-input"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your preferred name"
            disabled={saving || !isPersistenceConfigured}
          />
          <button
            type="submit"
            className="primary-cosmic-btn"
            disabled={saving || !isPersistenceConfigured}
          >
            {saving ? 'Saving…' : 'Save Name'}
          </button>
        </div>
        {!isPersistenceConfigured && (
          <p className="space-muted-note">
            Profile updates require a connected Supabase project.
          </p>
        )}
        {feedback && (
          <p
            className={feedback.type === 'error' ? 'field-error' : 'space-success-text'}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.text}
          </p>
        )}
      </form>
    </article>
  );
}
