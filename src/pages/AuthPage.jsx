import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import LanguageSwitcher from '../i18n/LanguageSwitcher.jsx';
import {
  googleClientId,
  loadGoogleIdentityScript,
} from '../lib/googleIdentity.js';
import {
  createOidcNoncePair,
  sanitizeNextPath,
  validateEmailOnly,
  validateLoginForm,
  validateSignupForm,
} from '../utils/authHelpers.js';

function GoogleMark() {
  return (
    <svg className="google-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.25-.95 2.31-2.02 3.02l3.27 2.54c1.9-1.75 3-4.33 3-7.4 0-.71-.06-1.4-.18-2.06H12Z"
      />
      <path
        fill="#4285F4"
        d="M12 22c2.7 0 4.96-.9 6.62-2.43l-3.27-2.54c-.9.6-2.06.96-3.35.96-2.58 0-4.77-1.74-5.55-4.08H3.07v2.61A9.99 9.99 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.45 13.91a5.98 5.98 0 0 1 0-3.82V7.48H3.07a10 10 0 0 0 0 9.04l3.38-2.61Z"
      />
      <path
        fill="#34A853"
        d="M12 6.01c1.47 0 2.79.5 3.82 1.5l2.87-2.87C16.95 3.02 14.7 2 12 2a9.99 9.99 0 0 0-8.93 5.48l3.38 2.61C7.23 7.75 9.42 6.01 12 6.01Z"
      />
    </svg>
  );
}

export default function AuthPage() {
  const {
    isAuthenticated,
    isLoading,
    isConfigured,
    isGoogleIdentityConfigured,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithGoogleIdToken,
    signInWithPassword,
    signUpWithPassword,
    requestPasswordReset,
  } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  const rawFrom = location.state?.from
    ? `${location.state.from.pathname || '/'}${location.state.from.search || ''}${
        location.state.from.hash || ''
      }`
    : '/';
  const nextPath = sanitizeNextPath(rawFrom);

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot' | 'verify-email' | 'reset-sent'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [gisFailed, setGisFailed] = useState(false);

  const gisSlotRef = useRef(null);
  const nonceRef = useRef(null);
  const gisInFlightRef = useRef(false);
  const gisMountedRef = useRef(true);

  const shouldUseGis =
    isConfigured &&
    isGoogleIdentityConfigured &&
    (mode === 'login' || mode === 'signup');

  const initAndRenderGis = useCallback(
    async (gis, activeMode, activeLang, isCancelled = () => false) => {
      const container = gisSlotRef.current;
      if (!container || !gisMountedRef.current || isCancelled()) return;

      const noncePair = await createOidcNoncePair();
      if (!gisMountedRef.current || !gisSlotRef.current || isCancelled()) return;
      nonceRef.current = noncePair;

      const handleCredential = async (response) => {
        if (gisInFlightRef.current) return;
        const rawNonce = nonceRef.current?.rawNonce;
        // Consume nonce immediately so it is never replayed in memory.
        nonceRef.current = null;

        const idToken = response?.credential;
        if (!idToken || !rawNonce) {
          setLocalError('Google sign-in could not be verified. Please try again.');
          try {
            await initAndRenderGis(gis, activeMode, activeLang);
          } catch {
            if (gisMountedRef.current) setGisFailed(true);
          }
          return;
        }

        gisInFlightRef.current = true;
        setLocalError('');
        clearAuthError();
        setIsGoogleLoading(true);

        const { error } = await signInWithGoogleIdToken({
          idToken,
          nonce: rawNonce,
        });

        gisInFlightRef.current = false;
        if (!gisMountedRef.current) return;

        if (error) {
          setLocalError(error);
          setIsGoogleLoading(false);
          // Rotate to a fresh nonce pair so the user can retry cleanly.
          try {
            await initAndRenderGis(gis, activeMode, activeLang);
          } catch {
            if (gisMountedRef.current) setGisFailed(true);
          }
          return;
        }

        setIsGoogleLoading(false);
        navigate(nextPath, { replace: true });
      };

      gis.initialize({
        client_id: googleClientId,
        nonce: noncePair.hashedNonce,
        callback: handleCredential,
        ux_mode: 'popup',
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      const measuredWidth = Math.round(gisSlotRef.current.clientWidth || 320);
      const buttonWidth = Math.min(360, Math.max(240, measuredWidth));
      gisSlotRef.current.innerHTML = '';
      gis.renderButton(gisSlotRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: buttonWidth,
        text: activeMode === 'signup' ? 'signup_with' : 'continue_with',
        locale: activeLang === 'gu' ? 'gu' : activeLang === 'hi' ? 'hi' : 'en',
      });
    },
    [clearAuthError, navigate, nextPath, signInWithGoogleIdToken]
  );

  useEffect(() => {
    gisMountedRef.current = true;
    return () => {
      gisMountedRef.current = false;
      nonceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!shouldUseGis || gisFailed || isAuthenticated) return undefined;

    let cancelled = false;

    loadGoogleIdentityScript()
      .then((gis) => {
        if (cancelled || !gisMountedRef.current) return undefined;
        return initAndRenderGis(gis, mode, lang, () => cancelled);
      })
      .catch(() => {
        if (cancelled || !gisMountedRef.current) return;
        nonceRef.current = null;
        setGisFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [gisFailed, initAndRenderGis, isAuthenticated, lang, mode, shouldUseGis]);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={nextPath} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setLocalError('');
    setPassword('');
    setConfirmPassword('');
    clearAuthError();
  };

  const handleGoogleAuth = async () => {
    setLocalError('');
    setIsGoogleLoading(true);
    const { error } = await signInWithGoogle(nextPath);
    if (error) {
      setLocalError(error);
      setIsGoogleLoading(false);
    }
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');
    clearAuthError();

    const errors = validateLoginForm({ email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const { error } = await signInWithPassword({ email, password });
    setIsSubmitting(false);

    if (error) {
      setLocalError(error);
      return;
    }

    navigate(nextPath, { replace: true });
  };

  const handleSignupSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');
    clearAuthError();

    const errors = validateSignupForm({ email, password, confirmPassword });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const { needsEmailConfirmation, error } = await signUpWithPassword({
      email,
      password,
      fullName,
    });
    setIsSubmitting(false);

    if (error) {
      setLocalError(error);
      return;
    }

    if (needsEmailConfirmation) {
      setPendingEmail(email.trim());
      setMode('verify-email');
      setPassword('');
      setConfirmPassword('');
      return;
    }

    navigate(nextPath, { replace: true });
  };

  const handleForgotSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');
    clearAuthError();

    const emailErr = validateEmailOnly(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    const { error } = await requestPasswordReset(email);
    setIsSubmitting(false);

    if (error) {
      setLocalError(error);
      return;
    }

    setPendingEmail(email.trim());
    setMode('reset-sent');
  };

  const busy = isSubmitting || isGoogleLoading;
  const visibleError = localError || authError;

  return (
    <div className="auth-shell auth-shell-with-lang">
      <PageMeta
        title={mode === 'signup' ? t('auth.createAccountBtn') : mode === 'forgot' ? t('auth.resetTitle') : t('auth.signInBtn')}
        description="Sign in or create an account to access The Cosmic Daily."
        path="/auth"
      />

      <div className="starfield starfield-far" aria-hidden="true" />
      <div className="starfield starfield-near" aria-hidden="true" />
      <div className="cosmic-nebula" aria-hidden="true" />

      <div className="auth-lang-bar">
        <LanguageSwitcher variant="inline" />
      </div>

      <div className="auth-layout container">
        <aside className="auth-editorial-panel" aria-label="About The Cosmic Daily">
          <div className="auth-brand-row">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="16.5" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
                <path d="M21.8 9.8a8.6 8.6 0 1 0 0 16.4 7 7 0 1 1 0-16.4Z" fill="currentColor" />
                <path d="M24.6 11.6l.75 2.05 2.05.75-2.05.75-.75 2.05-.75-2.05-2.05-.75 2.05-.75.75-2.05Z" fill="var(--accent-lavender)" />
              </svg>
            </span>
            <span className="brand-name">The Cosmic Daily</span>
          </div>

          <div className="hero-ornament auth-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✦</span>
            <span className="ornament-line" />
          </div>

          <h1 className="auth-hero-title">
            {t('auth.heroTitle')}
          </h1>
          <p className="auth-hero-copy">
            {t('auth.heroCopy')}
          </p>

          <ul className="auth-feature-list">
            <li>{t('auth.bullet1')}</li>
            <li>{t('auth.bullet2')}</li>
            <li>{t('auth.bullet3')}</li>
          </ul>
        </aside>

        <section className="auth-card" aria-labelledby="auth-card-heading">
          {!isConfigured && (
            <div className="auth-config-warning" role="alert">
              <strong>
                {lang === 'gu'
                  ? 'Supabase સેટઅપ જરૂરી:'
                  : lang === 'hi'
                  ? 'Supabase सेटअप ज़रूरी:'
                  : 'Supabase setup required:'}
              </strong>{' '}
              {lang === 'gu' ? (
                <>
                  સાઇન-ઇન ચાલુ કરવા તમારી <code>.env</code> ફાઇલમાં{' '}
                  <code>VITE_SUPABASE_URL</code> અને{' '}
                  <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> ઉમેરો.
                </>
              ) : lang === 'hi' ? (
                <>
                  साइन-इन चालू करने के लिए अपनी <code>.env</code> फ़ाइल में{' '}
                  <code>VITE_SUPABASE_URL</code> और{' '}
                  <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> जोड़ें।
                </>
              ) : (
                <>
                  Add <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to your local{' '}
                  <code>.env</code> file to enable sign-in and account creation.
                </>
              )}
            </div>
          )}

          {mode === 'verify-email' ? (
            <div className="auth-notice-state">
              <div className="auth-notice-emblem" aria-hidden="true">✦</div>
              <h2 id="auth-card-heading" className="auth-card-title">
                Confirm your email
              </h2>
              <p className="auth-card-subtitle">
                We&rsquo;ve sent a verification link to{' '}
                <strong>{pendingEmail || 'your inbox'}</strong>. Please open that
                link to activate your account before signing in.
              </p>
              <button
                type="button"
                className="primary-cosmic-btn auth-submit-btn"
                onClick={() => switchMode('login')}
              >
                Back to Sign In
              </button>
            </div>
          ) : mode === 'reset-sent' ? (
            <div className="auth-notice-state">
              <div className="auth-notice-emblem" aria-hidden="true">✧</div>
              <h2 id="auth-card-heading" className="auth-card-title">
                Check your inbox
              </h2>
              <p className="auth-card-subtitle">
                If an account exists for <strong>{pendingEmail}</strong>, a
                password reset link has been sent. Open it in this browser to
                choose a new password.
              </p>
              <button
                type="button"
                className="primary-cosmic-btn auth-submit-btn"
                onClick={() => switchMode('login')}
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="auth-card-header">
                <p className="page-eyebrow">
                  {mode === 'login'
                    ? t('auth.welcomeBack')
                    : mode === 'signup'
                    ? t('auth.beginJourney')
                    : t('auth.accountRecovery')}
                </p>
                <h2 id="auth-card-heading" className="auth-card-title">
                  {mode === 'login'
                    ? t('auth.signInTitle')
                    : mode === 'signup'
                    ? t('auth.signUpTitle')
                    : t('auth.resetTitle')}
                </h2>
                <p className="auth-card-subtitle">
                  {mode === 'login'
                    ? t('auth.signInSub')
                    : mode === 'signup'
                    ? t('auth.signUpSub')
                    : t('auth.resetSub')}
                </p>
              </div>

              {mode !== 'forgot' && (
                <>
                  {shouldUseGis && !gisFailed ? (
                    <div
                      className="google-gis-slot"
                      ref={gisSlotRef}
                      aria-busy={isGoogleLoading}
                    />
                  ) : (
                    <>
                      {shouldUseGis && gisFailed && (
                        <p className="auth-gis-fallback-note" role="status">
                          {t('auth.gisBlockedNote')}
                        </p>
                      )}
                      <button
                        type="button"
                        className="google-auth-btn"
                        onClick={handleGoogleAuth}
                        disabled={busy || !isConfigured}
                      >
                        <GoogleMark />
                        <span>
                          {isGoogleLoading
                            ? t('auth.redirectingGoogle')
                            : shouldUseGis && gisFailed
                            ? t('auth.gisFallbackBtn')
                            : mode === 'login'
                            ? t('auth.continueGoogle')
                            : t('auth.signUpGoogle')}
                        </span>
                      </button>
                    </>
                  )}

                  <div className="auth-divider" aria-hidden="true">
                    <span>{t('auth.orEmail')}</span>
                  </div>
                </>
              )}

              {visibleError && (
                <div className="auth-error-banner" role="alert">
                  {visibleError}
                </div>
              )}

              {mode === 'login' && (
                <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                  <div className="auth-field">
                    <label htmlFor="login-email" className="field-label">
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      className="cosmic-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={busy || !isConfigured}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                    />
                    {fieldErrors.email && (
                      <p id="login-email-error" className="field-error" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <PasswordField
                    id="login-password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    error={fieldErrors.password}
                    disabled={busy || !isConfigured}
                  />

                  <div className="auth-inline-row">
                    <button
                      type="button"
                      className="auth-text-link"
                      onClick={() => switchMode('forgot')}
                      disabled={busy}
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="primary-cosmic-btn auth-submit-btn"
                    disabled={busy || !isConfigured}
                  >
                    {isSubmitting ? t('auth.signingInBtn') : t('auth.signInBtn')}
                  </button>
                </form>
              )}

              {mode === 'signup' && (
                <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
                  <div className="auth-field">
                    <label htmlFor="signup-name" className="field-label">
                      Display Name (Optional)
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      className="cosmic-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="How should we greet you?"
                      autoComplete="name"
                      disabled={busy || !isConfigured}
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="signup-email" className="field-label">
                      Email Address
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      className="cosmic-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={busy || !isConfigured}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
                    />
                    {fieldErrors.email && (
                      <p id="signup-email-error" className="field-error" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <PasswordField
                    id="signup-password"
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    error={fieldErrors.password}
                    disabled={busy || !isConfigured}
                  />

                  <PasswordField
                    id="signup-confirm-password"
                    label="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    error={fieldErrors.confirmPassword}
                    disabled={busy || !isConfigured}
                  />

                  <button
                    type="submit"
                    className="primary-cosmic-btn auth-submit-btn"
                    disabled={busy || !isConfigured}
                  >
                    {isSubmitting ? 'Creating account…' : 'Create Account'}
                  </button>
                </form>
              )}

              {mode === 'forgot' && (
                <form className="auth-form" onSubmit={handleForgotSubmit} noValidate>
                  <div className="auth-field">
                    <label htmlFor="forgot-email" className="field-label">
                      Email Address
                    </label>
                    <input
                      id="forgot-email"
                      type="email"
                      className="cosmic-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={busy || !isConfigured}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'forgot-email-error' : undefined}
                    />
                    {fieldErrors.email && (
                      <p id="forgot-email-error" className="field-error" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="primary-cosmic-btn auth-submit-btn"
                    disabled={busy || !isConfigured}
                  >
                    {isSubmitting ? 'Sending reset link…' : 'Send Reset Link'}
                  </button>
                </form>
              )}

              <div className="auth-switch-row">
                {mode === 'login' ? (
                  <p>
                    {t('auth.newHere')}{' '}
                    <button
                      type="button"
                      className="auth-text-link"
                      onClick={() => switchMode('signup')}
                      disabled={busy}
                    >
                      {t('auth.createOne')}
                    </button>
                  </p>
                ) : (
                  <p>
                    {t('auth.alreadyHave')}{' '}
                    <button
                      type="button"
                      className="auth-text-link"
                      onClick={() => switchMode('login')}
                      disabled={busy}
                    >
                      {t('auth.signInBtn')}
                    </button>
                  </p>
                )}
              </div>

              <p className="auth-legal-links">
                {t('auth.legalAgree')}{' '}
                <Link to="/terms">{t('common.terms')}</Link> {t('auth.andWord')}{' '}
                <Link to="/privacy">{t('common.privacy')}</Link>.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
