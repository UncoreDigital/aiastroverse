import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.js';

export default function AccountSettingsSection({ email, onSignOut }) {
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState(null);

  const handleSignOut = async () => {
    setSigningOut(true);
    await onSignOut();
    setSigningOut(false);
    navigate('/auth', { replace: true });
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteFeedback(null);

    if (confirmText.trim() !== 'DELETE') {
      setDeleteFeedback({
        type: 'error',
        text: 'Please type DELETE in all caps to confirm permanent account deletion.',
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setDeleteFeedback({
        type: 'error',
        text: 'Supabase is not configured in this environment, so permanent account deletion is unavailable.',
      });
      return;
    }

    setDeletingAccount(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-account', {
        body: { confirm: 'DELETE' },
      });

      if (error || !data?.deleted) {
        const message =
          data?.error ||
          error?.message ||
          'Account deletion could not be completed. Verify the delete-account Edge Function is deployed or contact support.';
        setDeleteFeedback({ type: 'error', text: message });
        setDeletingAccount(false);
        return;
      }

      await onSignOut();
      navigate('/auth', { replace: true });
    } catch {
      setDeleteFeedback({
        type: 'error',
        text: 'Could not reach the account deletion service. Your account has not been deleted—please retry or contact support.',
      });
      setDeletingAccount(false);
    }
  };

  return (
    <article className="space-card" id="section-settings" aria-labelledby="settings-heading">
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">Privacy &amp; Security</p>
          <h2 id="settings-heading" className="space-card-title">
            Account Settings
          </h2>
        </div>
      </div>

      <p className="space-settings-copy">
        Signed in as <strong>{email}</strong>. Saved records are scoped strictly
        to your authenticated account via PostgreSQL Row Level Security
        (<code>auth.uid()</code>) when Supabase is connected.
      </p>

      <div className="space-settings-block">
        <h3>Session</h3>
        <button
          type="button"
          className="secondary-cosmic-btn"
          onClick={handleSignOut}
          disabled={signingOut || deletingAccount}
        >
          {signingOut ? 'Signing out…' : 'Sign out of this device'}
        </button>
      </div>

      <div className="space-settings-block space-deletion-box">
        <h3>Delete Account</h3>
        <p>
          Permanently deletes your login identity, profile, saved birth details,
          horoscopes, tarot history, compatibility reports, palm readings, and
          any uploaded palm photographs from private storage. This action cannot
          be undone.
        </p>

        {!showDeleteConfirm ? (
          <div style={{ marginTop: '0.75rem' }}>
            <button
              type="button"
              className="secondary-cosmic-btn danger-btn"
              onClick={() => {
                setShowDeleteConfirm(true);
                setDeleteFeedback(null);
              }}
              disabled={!isSupabaseConfigured}
            >
              Request Permanent Account Deletion
            </button>
            {!isSupabaseConfigured && (
              <p className="space-muted-note">
                Connect Supabase and deploy the <code>delete-account</code> Edge Function to enable self-service deletion.
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleDeleteAccount} style={{ marginTop: '0.85rem' }}>
            <label htmlFor="delete-confirm-input" className="field-label">
              Type <strong>DELETE</strong> to confirm
            </label>
            <div className="space-input-action-row" style={{ marginTop: '0.35rem' }}>
              <input
                id="delete-confirm-input"
                type="text"
                className="cosmic-input"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                autoComplete="off"
                disabled={deletingAccount}
              />
              <button
                type="submit"
                className="secondary-cosmic-btn danger-btn"
                disabled={deletingAccount || confirmText.trim() !== 'DELETE'}
              >
                {deletingAccount ? 'Deleting…' : 'Permanently Delete'}
              </button>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setConfirmText('');
                  setDeleteFeedback(null);
                }}
                disabled={deletingAccount}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {deleteFeedback && (
          <p
            className={deleteFeedback.type === 'error' ? 'field-error' : 'space-success-text'}
            role={deleteFeedback.type === 'error' ? 'alert' : 'status'}
            style={{ marginTop: '0.65rem' }}
          >
            {deleteFeedback.text}
          </p>
        )}
      </div>
    </article>
  );
}
