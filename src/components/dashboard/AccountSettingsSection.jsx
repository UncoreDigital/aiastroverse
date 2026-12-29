import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AccountSettingsSection({ email, onSignOut }) {
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await onSignOut();
    setSigningOut(false);
    navigate('/auth', { replace: true });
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
          disabled={signingOut}
        >
          {signingOut ? 'Signing out…' : 'Sign out of this device'}
        </button>
      </div>

      <div className="space-settings-block space-deletion-box">
        <h3>Account Deletion</h3>
        <p>
          Permanent account deletion removes your authentication identity and
          cascades across all saved profiles, horoscopes, tarot history, and
          compatibility reports. For security, account deletion cannot be
          performed safely from the browser using a public client key—it
          requires a trusted server-side endpoint (pending future backend
          implementation).
        </p>
        <p className="space-muted-note">
          In the meantime, you can delete your saved birth details, horoscopes,
          tarot readings, and compatibility reports individually above.
        </p>
      </div>
    </article>
  );
}
