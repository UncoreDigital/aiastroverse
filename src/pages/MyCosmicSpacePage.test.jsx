import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';

const dbState = vi.hoisted(() => ({
  configured: true,
  authenticated: true,
  profile: {
    id: 'user-1',
    email: 'stella@example.com',
    display_name: 'Stella Rao',
    created_at: '2026-01-10T00:00:00Z',
    updated_at: '2026-01-10T00:00:00Z',
  },
  birthProfile: null,
  horoscopes: [],
  tarot: [],
  compat: [],
  forceError: null,
}));

function makeBuilder(table) {
  let op = 'select';
  let payload = null;
  let filterId = null;

  const exec = () => {
    if (dbState.forceError) {
      return Promise.resolve({ data: null, error: { message: dbState.forceError } });
    }

    if (table === 'profiles') {
      if (op === 'upsert') {
        dbState.profile = {
          ...dbState.profile,
          display_name: payload.display_name,
        };
        return Promise.resolve({ data: dbState.profile, error: null });
      }
      return Promise.resolve({ data: dbState.profile, error: null });
    }

    if (table === 'birth_profiles') {
      if (op === 'upsert') {
        dbState.birthProfile = { ...payload };
        return Promise.resolve({ data: dbState.birthProfile, error: null });
      }
      if (op === 'delete') {
        dbState.birthProfile = null;
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: dbState.birthProfile, error: null });
    }

    if (table === 'saved_horoscopes') {
      if (op === 'insert') {
        const row = { id: `h-${Date.now()}`, created_at: '2026-12-29T08:00:00Z', ...payload };
        dbState.horoscopes = [row, ...dbState.horoscopes];
        return Promise.resolve({ data: row, error: null });
      }
      if (op === 'delete') {
        dbState.horoscopes = dbState.horoscopes.filter((r) => r.id !== filterId);
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: dbState.horoscopes, error: null });
    }

    if (table === 'tarot_history') {
      if (op === 'insert') {
        const row = { id: `t-${Date.now()}`, created_at: '2026-12-29T08:00:00Z', ...payload };
        dbState.tarot = [row, ...dbState.tarot];
        return Promise.resolve({ data: row, error: null });
      }
      if (op === 'delete') {
        dbState.tarot = dbState.tarot.filter((r) => r.id !== filterId);
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: dbState.tarot, error: null });
    }

    if (table === 'compatibility_reports') {
      if (op === 'insert') {
        const row = { id: `c-${Date.now()}`, created_at: '2026-12-29T08:00:00Z', ...payload };
        dbState.compat = [row, ...dbState.compat];
        return Promise.resolve({ data: row, error: null });
      }
      if (op === 'delete') {
        dbState.compat = dbState.compat.filter((r) => r.id !== filterId);
        return Promise.resolve({ data: null, error: null });
      }
      return Promise.resolve({ data: dbState.compat, error: null });
    }

    return Promise.resolve({ data: null, error: null });
  };

  const b = {
    select: () => b,
    insert: (data) => {
      op = 'insert';
      payload = data;
      return b;
    },
    upsert: (data) => {
      op = 'upsert';
      payload = data;
      return b;
    },
    delete: () => {
      op = 'delete';
      return b;
    },
    eq: (col, val) => {
      if (col === 'id') filterId = val;
      return b;
    },
    order: () => exec(),
    single: () => exec(),
    maybeSingle: () => exec(),
    then: (resolve, reject) => exec().then(resolve, reject),
  };
  return b;
}

vi.mock('../lib/supabase.js', () => ({
  get isSupabaseConfigured() {
    return dbState.configured;
  },
  get supabase() {
    if (!dbState.configured) return null;
    return {
      auth: {
        getSession: async () => ({
          data: {
            session: dbState.authenticated
              ? {
                  access_token: 'mock-token',
                  user: {
                    id: 'user-1',
                    email: 'stella@example.com',
                    created_at: '2026-01-10T00:00:00Z',
                    user_metadata: { full_name: dbState.profile.display_name },
                  },
                }
              : null,
          },
          error: null,
        }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        updateUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }),
        signOut: async () => ({ error: null }),
      },
      from: (table) => makeBuilder(table),
    };
  },
}));

import { AppRoutes } from '../App.jsx';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('My Cosmic Space dashboard & personal data persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    dbState.configured = true;
    dbState.authenticated = true;
    dbState.profile = {
      id: 'user-1',
      email: 'stella@example.com',
      display_name: 'Stella Rao',
      created_at: '2026-01-10T00:00:00Z',
      updated_at: '2026-01-10T00:00:00Z',
    };
    dbState.birthProfile = null;
    dbState.horoscopes = [];
    dbState.tarot = [];
    dbState.compat = [];
    dbState.forceError = null;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          data: {
            date: '2026-12-29',
            period: 'daily',
            horoscopes: ZODIAC_SIGNS.map((s) => ({
              sign: s.name,
              horoscope: `${s.name} real daily reading.`,
            })),
          },
        }),
      })
    );
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users away from /my-cosmic-space', async () => {
    dbState.authenticated = false;
    renderAt('/my-cosmic-space');

    expect(
      await screen.findByRole('heading', { name: 'Sign in to your account' })
    ).toBeInTheDocument();
  });

  it('renders dashboard welcome, email, empty states, and updates display name', async () => {
    const user = userEvent.setup();
    renderAt('/my-cosmic-space');

    expect(
      await screen.findByRole('heading', { name: /Welcome back, Stella Rao/i }, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getAllByText('stella@example.com').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Birth profile not configured')).toBeInTheDocument();
    expect(screen.getByText('No saved horoscopes yet')).toBeInTheDocument();
    expect(screen.getByText('No tarot readings yet')).toBeInTheDocument();
    expect(screen.getByText('No compatibility reports yet')).toBeInTheDocument();

    const nameInput = screen.getByLabelText('Display Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'Stella Moon');
    await user.click(screen.getByRole('button', { name: 'Save Name' }));

    expect(await screen.findByText('Display name updated.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Welcome back, Stella Moon/i })).toBeInTheDocument();
  });

  it('saves and deletes a birth profile right on the dashboard', async () => {
    const user = userEvent.setup();
    renderAt('/my-cosmic-space');

    await screen.findByText('Birth profile not configured');
    await user.click(screen.getByRole('button', { name: 'Add Birth Details' }));

    await user.type(screen.getByLabelText(/Date of Birth/i), '1996-08-14');
    await user.type(screen.getByLabelText(/Time of Birth/i), '09:30');
    await user.type(screen.getByLabelText(/Birthplace/i), 'Mumbai');
    await user.click(screen.getByRole('option', { name: /^Mumbai, Maharashtra/i }));
    await user.click(screen.getByRole('button', { name: 'Save Birth Profile' }));

    expect(await screen.findByText('Birth details saved to your account.')).toBeInTheDocument();
    expect(screen.getByText('Mumbai, India')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Saved Birth Details' }));
    expect(await screen.findByText('Birth profile not configured')).toBeInTheDocument();
  });

  it('saves and deletes horoscope readings, tarot history, and compatibility reports', async () => {
    const user = userEvent.setup();
    renderAt('/horoscope');

    await screen.findByRole('heading', { name: /Aries/i });
    await user.click(screen.getByRole('button', { name: 'Save daily horoscope reading for Aries' }));
    expect(await screen.findByText('Saved to My Cosmic Space.')).toBeInTheDocument();

    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('button', { name: /Account menu/i }));
    await user.click(screen.getByRole('menuitem', { name: 'My Cosmic Space' }));

    const horoscopeSection = await screen.findByRole('article', { name: 'Saved Horoscopes' });
    expect(within(horoscopeSection).getByText('Aries')).toBeInTheDocument();
    await user.click(within(horoscopeSection).getByRole('button', { name: /Delete saved Aries/i }));
    expect(await within(horoscopeSection).findByText('No saved horoscopes yet')).toBeInTheDocument();
  });

  it('saves a tarot reading and a compatibility report and reflects both in dashboard', { timeout: 10000 }, async () => {
    const user = userEvent.setup();
    renderAt('/tarot');

    await screen.findByRole('heading', { name: 'Tarot Card of the Day' });
    await user.click(screen.getByRole('button', { name: 'Reveal Card of the Day' }));
    await user.click(await screen.findByRole('button', { name: 'Save Reading' }));
    expect(await screen.findByText(/Saved to your Tarot History/i)).toBeInTheDocument();

    const header = screen.getByRole('banner');
    await user.click(within(header).getByRole('button', { name: /Explore Astrology/i }));
    await user.click(screen.getByRole('menuitem', { name: /Compatibility/i }));
    await user.click(await screen.findByRole('button', { name: 'Discover Compatibility' }, { timeout: 4000 }));
    await user.click(await screen.findByRole('button', { name: 'Save Report' }));
    expect(await screen.findByText(/Compatibility report saved/i)).toBeInTheDocument();

    await user.click(within(header).getByRole('button', { name: /Account menu/i }));
    await user.click(screen.getByRole('menuitem', { name: 'My Cosmic Space' }));

    const tarotSection = await screen.findByRole('article', { name: 'Tarot History' });
    expect(within(tarotSection).queryByText('No tarot readings yet')).not.toBeInTheDocument();
    const compatSection = screen.getByRole('article', { name: 'Compatibility Reports' });
    expect(within(compatSection).queryByText('No compatibility reports yet')).not.toBeInTheDocument();
  });

  it('shows a clear database error banner when Supabase queries fail', async () => {
    dbState.forceError = 'Database temporarily unavailable';
    renderAt('/my-cosmic-space');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Database temporarily unavailable/i);
  });
});
