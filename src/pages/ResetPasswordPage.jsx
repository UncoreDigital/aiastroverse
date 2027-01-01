import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { supabase } from '../lib/supabase.js';
import {
  formatAuthError,
  validateResetPasswordForm,
} from '../utils/authHelpers.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function ResetPasswordPage() {
  const { isAuthenticated, isLoading, updatePassword } = useAuth();
  const { t } = useLanguage();
  const [stage, setStage] = useState('checking'); // 'checking' | 'ready' | 'invalid' | 'done'
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const recoveryHandledRef = useRef(false);

  useEffect(() => {
    if (recoveryHandledRef.current) return;
    recoveryHandledRef.current = true;

    async function verifyRecoveryLink() {
      if (!supabase) {
        setErrorMessage(
          'Supabase authentication is not configured. Please check your environment variables.'
        );
        setStage('invalid');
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
      const type = searchParams.get('type') || hashParams.get('type') || 'recovery';
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      if (window.location.search || window.location.hash) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (urlError) {
        setErrorMessage(formatAuthError(urlError));
        setStage('invalid');
        return;
      }

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            setErrorMessage(formatAuthError(error));
            setStage('invalid');
            return;
          }
          setStage('ready');
          return;
        }

        if (tokenHash) {
          const { error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type || 'recovery',
          });
          if (error) {
            setErrorMessage(formatAuthError(error));
            setStage('invalid');
            return;
          }
          setStage('ready');
          return;
        }

        if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            setErrorMessage(formatAuthError(error));
            setStage('invalid');
            return;
          }
          setStage('ready');
          return;
        }

        // No URL parameters — check if an active recovery/auth session exists already.
        const { data } = await supabase.auth.getSession();
        if (data?.session) {
          setStage('ready');
        } else {
          setErrorMessage(
            'This password reset link is missing, invalid, or has expired. Please request a new reset email.'
          );
          setStage('invalid');
        }
      } catch (err) {
        setErrorMessage(formatAuthError(err));
        setStage('invalid');
      }
    }

    verifyRecoveryLink();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const errors = validateResetPasswordForm({ password, confirmPassword });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const { error } = await updatePassword(password);
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error);
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setStage('done');
  };

  const effectiveStage = stage === 'checking' && !isLoading && isAuthenticated ? 'ready' : stage;

  return (
    <div className="auth-shell">
      <PageMeta
        title="Set New Password"
        description="Choose a new password for your The Cosmic Daily account."
        path="/reset-password"
      />
      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />

      <section className="auth-card auth-callback-card" aria-labelledby="reset-heading">
        {effectiveStage === 'checking' && (
          <div className="auth-notice-state" role="status" aria-busy="true">
            <span className="celestial-spinner" aria-hidden="true">
              <span className="spinner-ring" />
              <span className="spinner-core">✦</span>
            </span>
            <h1 id="reset-heading" className="auth-card-title">
              {t('reset.checking')}
            </h1>
          </div>
        )}

        {effectiveStage === 'invalid' && (
          <div className="auth-notice-state">
            <div className="auth-notice-emblem" aria-hidden="true">✧</div>
            <h1 id="reset-heading" className="auth-card-title">
              {t('reset.invalidTitle')}
            </h1>
            <p className="auth-card-subtitle" role="alert">
              {errorMessage}
            </p>
            <Link to="/auth" className="primary-cosmic-btn auth-submit-btn">
              {t('callback.returnBtn')}
            </Link>
          </div>
        )}

        {effectiveStage === 'done' && (
          <div className="auth-notice-state">
            <div className="auth-notice-emblem" aria-hidden="true">✦</div>
            <h1 id="reset-heading" className="auth-card-title">
              {t('reset.doneTitle')}
            </h1>
            <p className="auth-card-subtitle">
              {t('reset.doneCopy')}
            </p>
            <Link to="/" className="primary-cosmic-btn auth-submit-btn">
              {t('reset.enterApp')}
            </Link>
          </div>
        )}

        {effectiveStage === 'ready' && (
          <>
            <div className="auth-card-header">
              <p className="page-eyebrow">{t('reset.eyebrow')}</p>
              <h1 id="reset-heading" className="auth-card-title">
                {t('reset.title')}
              </h1>
              <p className="auth-card-subtitle">
                {t('reset.subtitle')}
              </p>
            </div>

            {errorMessage && (
              <div className="auth-error-banner" role="alert">
                {errorMessage}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <PasswordField
                id="reset-new-password"
                label={t('reset.newPassword')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('reset.placeholder')}
                autoComplete="new-password"
                error={fieldErrors.password}
                disabled={isSubmitting}
              />

              <PasswordField
                id="reset-confirm-password"
                label={t('reset.confirmNew')}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t('reset.reenter')}
                autoComplete="new-password"
                error={fieldErrors.confirmPassword}
                disabled={isSubmitting}
              />

              <button
                type="submit"
                className="primary-cosmic-btn auth-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? t('reset.submitting') : t('reset.submit')}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
