import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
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

vi.mock('../lib/googleIdentity.js', () => ({
  googleClientId: '',
  isGoogleIdentityConfigured: false,
  loadGoogleIdentityScript: vi.fn(),
  disableGoogleAutoSelect: () => {
    window.google?.accounts?.id?.disableAutoSelect?.();
  },
}));

vi.mock('../lib/supabase.js', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: {
      getSession: authMock.getSession,
      onAuthStateChange: authMock.onAuthStateChange,
      signInWithPassword: authMock.signInWithPassword,
      signInWithOAuth: authMock.signInWithOAuth,
      signInWithIdToken: authMock.signInWithIdToken,
      signUp: authMock.signUp,
      resetPasswordForEmail: authMock.resetPasswordForEmail,
      updateUser: authMock.updateUser,
      signOut: authMock.signOut,
      exchangeCodeForSession: authMock.exchangeCodeForSession,
      verifyOtp: authMock.verifyOtp,
      setSession: authMock.setSession,
    },
  },
}));

import { AppRoutes } from '../App.jsx';

const fakeSession = {
  access_token: 'test-token',
  user: {
    id: 'user-1',
    email: 'stella@example.com',
    user_metadata: { full_name: 'Stella Rao' },
  },
};

function renderAt(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('Supabase Authentication flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: { date: '2026-12-29', period: 'daily', horoscopes: [] } }),
      })
    );
    vi.stubGlobal('scrollTo', vi.fn());

    authMock.onAuthStateChange.mockImplementation(() => ({
      data: { subscription: { unsubscribe: authMock.unsubscribe } },
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects fresh unauthenticated visitors on / directly to /auth without flashing the homepage', async () => {
    let resolveSession;
    authMock.getSession.mockReturnValue(
      new Promise((resolve) => {
        resolveSession = resolve;
      })
    );

    renderAt('/');

    // While auth is resolving, only the session-check screen renders — never the homepage.
    expect(screen.getByText(/Checking your celestial session/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your hands tell a story.' })).not.toBeInTheDocument();

    resolveSession({ data: { session: null }, error: null });

    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your hands tell a story.' })).not.toBeInTheDocument();
  });

  it('redirects unauthenticated visitors from / to /auth and lands on homepage after email login', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMock.signInWithPassword.mockResolvedValue({
      data: { session: fakeSession, user: fakeSession.user },
      error: null,
    });

    renderAt('/');

    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email Address'), 'stella@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByRole('heading', { name: 'Your hands tell a story.' })
    ).toBeInTheDocument();
  });

  it('initiates Google OAuth redirecting back to / when signing in from /', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMock.signInWithOAuth.mockResolvedValue({ data: {}, error: null });

    renderAt('/');

    await screen.findByRole('heading', { name: 'Sign in to your account' });
    await user.click(screen.getByRole('button', { name: /Continue with Google/i }));

    expect(authMock.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    expect(window.sessionStorage.getItem('the-cosmic-daily:post-auth-redirect')).toBe('/');
  });

  it('redirects unauthenticated users from protected routes including /palm-reading to /auth without showing protected content', async () => {
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });

    const { unmount } = renderAt('/horoscope');
    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Daily Readings' })).not.toBeInTheDocument();
    unmount();

    renderAt('/palm-reading');
    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup', { name: /Select hand to read/i })).not.toBeInTheDocument();
  });

  it('restores an existing session on refresh, lets the user sign out to /auth, and blocks re-entry to /', async () => {
    const user = userEvent.setup();
    const disableAutoSelect = vi.fn();
    window.google = { accounts: { id: { disableAutoSelect } } };
    authMock.getSession.mockResolvedValue({ data: { session: fakeSession }, error: null });
    authMock.signOut.mockResolvedValue({ error: null });

    const firstMount = renderAt('/');

    expect(
      await screen.findByRole('heading', { name: 'Your hands tell a story.' })
    ).toBeInTheDocument();

    // Simulate browser refresh while authenticated
    firstMount.unmount();
    const secondMount = renderAt('/');
    expect(
      await screen.findByRole('heading', { name: 'Your hands tell a story.' })
    ).toBeInTheDocument();

    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('button', { name: /Account menu.*Stella Rao/i }));
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));

    expect(authMock.signOut).toHaveBeenCalledTimes(1);
    expect(disableAutoSelect).toHaveBeenCalledTimes(1);
    delete window.google;
    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();

    // Simulate attempting to revisit protected content (e.g., via browser back) after logout
    secondMount.unmount();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    const afterLogout = renderAt('/');
    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Your hands tell a story.' })).not.toBeInTheDocument();
    afterLogout.unmount();
  });

  it('validates login inputs and redirects back to original destination after sign-in', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMock.signInWithPassword.mockResolvedValue({
      data: { session: fakeSession, user: fakeSession.user },
      error: null,
    });

    renderAt('/tarot');

    await screen.findByRole('heading', { name: 'Sign in to your account' });

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your password.')).toBeInTheDocument();
    expect(authMock.signInWithPassword).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Email Address'), 'stella@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(authMock.signInWithPassword).toHaveBeenCalledWith({
      email: 'stella@example.com',
      password: 'secret123',
    });
    expect(
      await screen.findByRole('heading', { name: 'Tarot Card of the Day' })
    ).toBeInTheDocument();
  });

  it('validates signup and displays email-confirmation-pending when no session is returned', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    authMock.signUp.mockResolvedValue({
      data: { user: { id: 'new-1', email: 'maya@example.com' }, session: null },
      error: null,
    });

    renderAt('/auth');

    await screen.findByRole('heading', { name: 'Sign in to your account' });
    await user.click(screen.getByRole('button', { name: 'Create an account' }));

    await user.type(screen.getByLabelText('Display Name (Optional)'), 'Maya');
    await user.type(screen.getByLabelText('Email Address'), 'maya@example.com');
    await user.type(screen.getByLabelText('Password'), 'abc');
    await user.type(screen.getByLabelText('Confirm Password'), 'xyz');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    expect(authMock.signUp).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('Password'));
    await user.clear(screen.getByLabelText('Confirm Password'));
    await user.type(screen.getByLabelText('Password'), 'secure123');
    await user.type(screen.getByLabelText('Confirm Password'), 'secure123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      await screen.findByRole('heading', { name: 'Confirm your email' })
    ).toBeInTheDocument();
    expect(screen.getByText('maya@example.com')).toBeInTheDocument();
  });

  it('handles PKCE callback errors gracefully on /auth/callback', async () => {
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    window.history.replaceState({}, '', '/auth/callback?error=access_denied');

    renderAt('/auth/callback?error=access_denied');

    expect(
      await screen.findByRole('heading', { name: 'Unable to complete sign-in' })
    ).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/cancelled/i);
  });

  it('exchanges PKCE code once on /auth/callback and navigates to the app', async () => {
    authMock.getSession.mockResolvedValue({ data: { session: fakeSession }, error: null });
    authMock.exchangeCodeForSession.mockResolvedValue({
      data: { session: fakeSession },
      error: null,
    });
    window.history.replaceState({}, '', '/auth/callback?code=valid-pkce-code');

    renderAt('/auth/callback?code=valid-pkce-code');

    expect(
      await screen.findByRole('heading', { name: 'Your hands tell a story.' })
    ).toBeInTheDocument();
    expect(authMock.exchangeCodeForSession).toHaveBeenCalledTimes(1);
    expect(authMock.exchangeCodeForSession).toHaveBeenCalledWith('valid-pkce-code');
  });

  it('handles invalid and valid password recovery flows on /reset-password', async () => {
    const user = userEvent.setup();
    authMock.getSession.mockResolvedValue({ data: { session: null }, error: null });
    window.history.replaceState({}, '', '/reset-password');

    const first = renderAt('/reset-password');
    expect(
      await screen.findByRole('heading', { name: 'Reset link unavailable' })
    ).toBeInTheDocument();
    first.unmount();

    authMock.verifyOtp.mockResolvedValue({
      data: { session: fakeSession, user: fakeSession.user },
      error: null,
    });
    authMock.updateUser.mockResolvedValue({
      data: { user: fakeSession.user },
      error: null,
    });
    window.history.replaceState({}, '', '/reset-password?token_hash=abc123&type=recovery');

    renderAt('/reset-password?token_hash=abc123&type=recovery');

    expect(
      await screen.findByRole('heading', { name: 'Choose a new password' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('New Password'), 'newpass123');
    await user.type(screen.getByLabelText('Confirm New Password'), 'newpass123');
    await user.click(screen.getByRole('button', { name: 'Update Password' }));

    expect(authMock.updateUser).toHaveBeenCalledWith({ password: 'newpass123' });
    expect(
      await screen.findByRole('heading', { name: 'Password updated' })
    ).toBeInTheDocument();
  });
});
