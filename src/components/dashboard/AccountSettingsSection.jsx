import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function AccountSettingsSection({ email, onSignOut }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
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
          <p className="feature-highlight-eyebrow">{t('dashExtra.privacyEyebrow')}</p>
          <h2 id="settings-heading" className="space-card-title">
            {t('space.settingsTitle')}
          </h2>
        </div>
      </div>

      <p className="space-settings-copy">
        {t('dashExtra.signedInAs')} <strong>{email}</strong>. {t('dashExtra.privateNote')}
      </p>

      <div className="space-settings-block">
        <h3>{t('dashExtra.sessionTitle')}</h3>
        <button
          type="button"
          className="secondary-cosmic-btn"
          onClick={handleSignOut}
          disabled={signingOut || deletingAccount}
        >
          {signingOut ? 'Signing out…' : t('dash.signOutDevice')}
        </button>
      </div>

      <div className="space-settings-block space-deletion-box">
        <h3>{t('space.deleteAccount')}</h3>
        <p>
          {t('dash.deleteWarning')}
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
              {t('dash.deleteAccountBtn')}
            </button>
            {!isSupabaseConfigured && (
              <p className="space-muted-note">
                {t('dashExtra.selfServiceNote')}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleDeleteAccount} style={{ marginTop: '0.85rem' }}>
            <label htmlFor="delete-confirm-input" className="field-label">
              {t('dash.typeDelete')}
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
                {deletingAccount ? t('common.deleting') : t('dash.permDelete')}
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
                {t('common.cancel')}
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
