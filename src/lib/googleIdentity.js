const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const GIS_LOAD_TIMEOUT_MS = 8000;

export const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
export const isGoogleIdentityConfigured = Boolean(googleClientId);

let scriptPromise = null;

/**
 * Lazily loads Google Identity Services (GIS) once when needed on /auth.
 * Resolves to `window.google.accounts.id` or rejects clearly if blocked
 * (ad-blockers, CSP, offline networks, or timeout).
 */
export function loadGoogleIdentityScript() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Identity Services requires a browser environment.'));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }

  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`);
    const timer = window.setTimeout(() => {
      scriptPromise = null;
      reject(new Error('Google sign-in script timed out.'));
    }, GIS_LOAD_TIMEOUT_MS);

    const finishSuccess = () => {
      window.clearTimeout(timer);
      if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id);
      } else {
        scriptPromise = null;
        reject(new Error('Google Identity Services did not initialize.'));
      }
    };

    const finishError = () => {
      window.clearTimeout(timer);
      scriptPromise = null;
      reject(new Error('Google sign-in script could not be loaded (it may be blocked).'));
    };

    if (existing) {
      existing.addEventListener('load', finishSuccess, { once: true });
      existing.addEventListener('error', finishError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = finishSuccess;
    script.onerror = finishError;
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Disables GIS automatic re-selection on explicit logout so users are not
 * silently signed back in on the /auth screen.
 */
export function disableGoogleAutoSelect() {
  try {
    window.google?.accounts?.id?.disableAutoSelect?.();
  } catch {
    // Non-fatal if GIS is unavailable or blocked.
  }
}

/**
 * Test helper to reset cached script promise between unit tests.
 */
export function __resetGoogleIdentityLoaderForTests() {
  scriptPromise = null;
}
