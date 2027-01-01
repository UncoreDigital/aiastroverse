const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POST_AUTH_REDIRECT_KEY = 'the-cosmic-daily:post-auth-redirect';
const MIN_PASSWORD_LENGTH = 8;

const DISALLOWED_REDIRECT_PREFIXES = ['/auth', '/reset-password'];

/**
 * Validates and sanitizes an internal redirect target so open-redirect URLs
 * or auth-loop paths are never followed.
 */
export function sanitizeNextPath(rawPath) {
  if (typeof rawPath !== 'string') return '/';
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';

  const pathnameOnly = trimmed.split(/[?#]/)[0].toLowerCase();
  if (
    DISALLOWED_REDIRECT_PREFIXES.some(
      (prefix) => pathnameOnly === prefix || pathnameOnly.startsWith(`${prefix}/`)
    )
  ) {
    return '/';
  }

  return trimmed;
}

/**
 * Persists the intended post-login destination temporarily in sessionStorage
 * for the duration of an OAuth redirect handshake.
 */
export function savePendingRedirect(path) {
  const safePath = sanitizeNextPath(path);
  try {
    window.sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, safePath);
  } catch {
    // Ignore storage quota or restricted-mode errors.
  }
}

/**
 * Reads and removes the pending post-login destination from sessionStorage.
 */
export function consumePendingRedirect() {
  try {
    const raw = window.sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
    window.sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    return sanitizeNextPath(raw);
  } catch {
    return '/';
  }
}

/**
 * Returns the origin-relative callback URL for the current browser environment.
 */
export function getAuthCallbackUrl() {
  return `${window.location.origin}/auth/callback`;
}

/**
 * Returns the origin-relative password reset URL for the current browser environment.
 */
export function getResetPasswordUrl() {
  return `${window.location.origin}/reset-password`;
}

/**
 * Generates a fresh cryptographic OIDC nonce pair strictly in memory using Web Crypto:
 * - `hashedNonce` (SHA-256 lowercase hex) is passed to Google Identity Services.
 * - `rawNonce` (URL-safe base64 from 32 random bytes) is passed to Supabase `signInWithIdToken`.
 * Never stored in localStorage or sessionStorage.
 */
export async function createOidcNoncePair() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues || !cryptoObj?.subtle) {
    throw new Error('Secure cryptography is unavailable in this browser.');
  }

  const bytes = new Uint8Array(32);
  cryptoObj.getRandomValues(bytes);
  const rawNonce = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const encoded = new TextEncoder().encode(rawNonce);
  const hashBuffer = await cryptoObj.subtle.digest('SHA-256', encoded);
  const hashedNonce = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return { rawNonce, hashedNonce };
}

/**
 * Validates email + password for the login form.
 */
export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = String(email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  }

  return errors;
}

/**
 * Validates signup inputs (name optional, email required, password >= 8 chars, match confirm).
 */
export function validateSignupForm({ email, password, confirmPassword }) {
  const errors = {};
  const trimmedEmail = String(email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please create a password.';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * Validates a forgot-password email request.
 */
export function validateEmailOnly(email) {
  const trimmedEmail = String(email || '').trim();
  if (!trimmedEmail) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_RE.test(trimmedEmail)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

/**
 * Validates new password fields during password recovery.
 */
export function validateResetPasswordForm({ password, confirmPassword }) {
  const errors = {};

  if (!password) {
    errors.password = 'Please enter a new password.';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * Converts Supabase Auth errors into calm, readable user messages without
 * exposing internal implementation details or secrets.
 */
export function formatAuthError(error) {
  if (!error) return 'An unexpected authentication error occurred. Please try again.';

  const raw = String(error.message || error.error_description || error).trim();
  const lower = raw.toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please double-check your details and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in. Check your inbox for the confirmation link.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts right now. Please wait a moment and try again.';
  }
  if (lower.includes('access_denied') || lower.includes('cancelled') || lower.includes('canceled')) {
    return 'Sign-in was cancelled before completion. You can try again whenever you are ready.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired') || lower.includes('invalid token')) {
    return 'This link has expired or is no longer valid. Please request a fresh link and try again.';
  }
  if (lower.includes('code verifier') || lower.includes('pkce')) {
    return 'Your sign-in link could not be verified in this browser session. Please request a new link or try signing in again.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Unable to reach the authentication service. Please check your connection and try again.';
  }
  if (lower.includes('same password') || lower.includes('should be different')) {
    return 'Your new password must be different from your current password.';
  }

  return raw || 'Authentication failed. Please try again.';
}

/**
 * Derives display identity strictly from the authenticated Supabase user object.
 */
export function getUserDisplayIdentity(user) {
  if (!user) {
    return { displayName: '', email: '', initials: '' };
  }

  const email = typeof user.email === 'string' ? user.email.trim() : '';
  const metaName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === 'string'
      ? user.user_metadata.name.trim()
      : '';

  const displayName = metaName || email || 'Account';
  const parts = displayName.split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();

  return { displayName, email, initials };
}
