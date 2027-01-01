import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { supabase } from '../lib/supabase.js';
import {
  consumePendingRedirect,
  formatAuthError,
} from '../utils/authHelpers.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

/**
 * Handles OAuth (PKCE code exchange), email verification, and password recovery
 * callbacks exactly once, preventing duplicate exchanges or callback loops.
 */
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [errorMessage, setErrorMessage] = useState('');
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    async function completeCallback() {
      if (!supabase) {
        setErrorMessage(
          'Supabase authentication is not configured. Please check your environment variables.'
        );
        return;
      }

      const searchParams = new URLSearchParams(window.location.search);
      const hashRaw = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hashRaw);

      const urlError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        hashParams.get('error_description') ||
        hashParams.get('error');

      const code = searchParams.get('code');
      const tokenHash = searchParams.get('token_hash');
      const type = searchParams.get('type') || hashParams.get('type') || '';
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      // Remove sensitive callback parameters from the address bar immediately.
      if (window.location.search || window.location.hash) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (urlError) {
        setErrorMessage(formatAuthError(urlError));
        return;
      }

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            setErrorMessage(formatAuthError(error));
            return;
          }
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type,
          });
          if (error) {
            setErrorMessage(formatAuthError(error));
            return;
          }
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            setErrorMessage(formatAuthError(error));
            return;
          }
        } else {
          // No code or token in URL — verify if a valid session already exists.
          const { data, error } = await supabase.auth.getSession();
          if (error || !data?.session) {
            setErrorMessage(
              'This authentication link is missing a valid verification code or has already been used.'
            );
            return;
          }
        }

        if (type === 'recovery') {
          navigate('/reset-password', { replace: true });
          return;
        }

        const nextPath = consumePendingRedirect();
        navigate(nextPath, { replace: true });
      } catch (err) {
        setErrorMessage(formatAuthError(err));
      }
    }

    completeCallback();
  }, [navigate]);

  return (
    <div className="auth-shell">
      <PageMeta
        title="Completing Sign-In"
        description="Completing secure authentication for The Cosmic Daily."
        path="/auth/callback"
      />
      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />

      <section className="auth-card auth-callback-card" aria-live="polite">
        {errorMessage ? (
          <div className="auth-notice-state">
            <div className="auth-notice-emblem" aria-hidden="true">✧</div>
            <h1 className="auth-card-title">{t('callback.errorTitle')}</h1>
            <p className="auth-card-subtitle" role="alert">
              {errorMessage}
            </p>
            <Link to="/auth" className="primary-cosmic-btn auth-submit-btn">
              {t('callback.returnBtn')}
            </Link>
          </div>
        ) : (
          <div className="auth-notice-state" role="status" aria-busy="true">
            <span className="celestial-spinner" aria-hidden="true">
              <span className="spinner-ring" />
              <span className="spinner-core">✦</span>
            </span>
            <h1 className="auth-card-title">{t('callback.loadingTitle')}</h1>
            <p className="auth-card-subtitle">
              {t('callback.loadingCopy')}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
