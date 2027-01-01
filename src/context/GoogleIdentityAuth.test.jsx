import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const authMock = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signInWithOAuth: vi.fn(),
  signInWithIdToken: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
  exchangeCodeForSession: vi.fn(),
  verifyOtp: vi.fn(),
  setSession: vi.fn(),
  unsubscribe: vi.fn(),
}));

const gisLoaderMock = vi.hoisted(() => ({
  loadGoogleIdentityScript: vi.fn(),
  disableGoogleAutoSelect: vi.fn(),
}));

vi.mock('../lib/supabase.js', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: authMock,
  },
}));

vi.mock('../lib/googleIdentity.js', () => ({
  googleClientId: 'test-client-id.apps.googleusercontent.com',
  isGoogleIdentityConfigured: true,
  loadGoogleIdentityScript: gisLoaderMock.loadGoogleIdentityScript,
  disableGoogleAutoSelect: gisLoaderMock.disableGoogleAutoSelect,
}));

import { AppRoutes } from '../App.jsx';
import { createOidcNoncePair } from '../utils/authHelpers.js';

const fakeSession = {
  access_token: 'supabase-session-token',
  user: {
    id: 'google-user-1',
    email: 'stella@example.com',
    user_metadata: { full_name: 'Stella Rao' },
  },
};

async function sha256Hex(value) {
  const buf = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function renderAt(initialEntry = '/auth') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('Google Identity Services (GIS) authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: { date: '2026-12-29', period: 'daily', horoscopes: [] } }),
      })
    );
    authMock.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: authMock.unsubscribe } },
    }));
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('creates a cryptographic in-memory nonce pair with SHA-256 hashed nonce and writes nothing to storage', async () => {
    const first = await createOidcNoncePair();
    const second = await createOidcNoncePair();

    expect(first.rawNonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(first.hashedNonce).toMatch(/^[0-9a-f]{64}$/);
    expect(first.hashedNonce).toBe(await sha256Hex(first.rawNonce));
    expect(first.rawNonce).not.toBe(second.rawNonce);
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('initializes GIS with hashed nonce, sends raw nonce to signInWithIdToken, redirects to nextPath, and never persists ID token or nonce', async () => {
    let capturedInitConfig = null;
    const renderButton = vi.fn((el) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Google GIS Mock';
      el.appendChild(btn);
    });

    gisLoaderMock.loadGoogleIdentityScript.mockResolvedValue({
      initialize: vi.fn((cfg) => {
        capturedInitConfig = cfg;
      }),
      renderButton,
    });

    authMock.signInWithIdToken.mockResolvedValue({
      data: { session: fakeSession, user: fakeSession.user },
      error: null,
    });

    renderAt('/tarot');

    await screen.findByRole('heading', { name: 'Sign in to your account' });
    await waitFor(() => expect(capturedInitConfig).not.toBeNull());

    expect(capturedInitConfig.client_id).toBe('test-client-id.apps.googleusercontent.com');
    expect(capturedInitConfig.nonce).toMatch(/^[0-9a-f]{64}$/);
    expect(capturedInitConfig.auto_select).toBe(false);
    expect(capturedInitConfig.ux_mode).toBe('popup');
    expect(renderButton).toHaveBeenCalledTimes(1);

    await act(async () => {
      await capturedInitConfig.callback({ credential: 'fake-google-id-token-jwt' });
    });

    expect(authMock.signInWithIdToken).toHaveBeenCalledTimes(1);
    const callArg = authMock.signInWithIdToken.mock.calls[0][0];
    expect(callArg.provider).toBe('google');
    expect(callArg.token).toBe('fake-google-id-token-jwt');
    expect(await sha256Hex(callArg.nonce)).toBe(capturedInitConfig.nonce);

    // Redirects back to the original protected route (/tarot).
    expect(
      await screen.findByRole('heading', { name: 'Tarot Card of the Day' })
    ).toBeInTheDocument();

    // Neither Google ID token nor raw nonce is written to web storage.
    expect(JSON.stringify(window.localStorage)).not.toContain('fake-google-id-token-jwt');
    expect(JSON.stringify(window.sessionStorage)).not.toContain('fake-google-id-token-jwt');
    expect(JSON.stringify(window.localStorage)).not.toContain(callArg.nonce);
    expect(JSON.stringify(window.sessionStorage)).not.toContain(callArg.nonce);
  });

  it('rotates the nonce pair after a failed signInWithIdToken response', async () => {
    const initCalls = [];
    gisLoaderMock.loadGoogleIdentityScript.mockResolvedValue({
      initialize: vi.fn((cfg) => {
        initCalls.push(cfg);
      }),
      renderButton: vi.fn(),
    });

    authMock.signInWithIdToken.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: { message: 'Invalid nonce' },
    });

    renderAt('/auth');

    await screen.findByRole('heading', { name: 'Sign in to your account' });
    await waitFor(() => expect(initCalls).toHaveLength(1));

    await act(async () => {
      await initCalls[0].callback({ credential: 'first-id-token' });
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/Invalid nonce/i);
    await waitFor(() => expect(initCalls).toHaveLength(2));
    expect(initCalls[1].nonce).not.toBe(initCalls[0].nonce);
  });

  it('falls back gracefully to standard Google OAuth when GIS script is blocked', async () => {
    const user = userEvent.setup();
    gisLoaderMock.loadGoogleIdentityScript.mockRejectedValue(
      new Error('Google sign-in script could not be loaded (it may be blocked).')
    );
    authMock.signInWithOAuth.mockResolvedValue({ data: {}, error: null });

    renderAt('/');

    await screen.findByRole('heading', { name: 'Sign in to your account' });

    expect(
      await screen.findByText(/Direct Google sign-in could not load/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Use standard Google sign-in/i }));
    expect(authMock.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  });

  it('calls disableGoogleAutoSelect on sign out', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: fakeSession }, error: null });
    authMock.signOut.mockResolvedValue({ error: null });

    renderAt('/');
    await screen.findByRole('heading', { name: 'Your hands tell a story.' });

    await user.click(screen.getByRole('button', { name: /Account menu.*Stella Rao/i }));
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));

    expect(authMock.signOut).toHaveBeenCalledTimes(1);
    expect(gisLoaderMock.disableGoogleAutoSelect).toHaveBeenCalledTimes(1);
  });
});
