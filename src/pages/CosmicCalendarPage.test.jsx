import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../lib/supabase.js', () => ({
  isSupabaseConfigured: false,
  supabase: null,
}));

// Override AuthContext cleanly so /cosmic-calendar can be tested without real Supabase credentials.
vi.mock('../context/AuthContext.jsx', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => ({
    session: { access_token: 'mock', user: { id: 'u-1', email: 'reader@example.com' } },
    user: { id: 'u-1', email: 'reader@example.com' },
    email: 'reader@example.com',
    displayName: 'Cosmic Reader',
    initials: 'CR',
    isAuthenticated: true,
    isLoading: false,
    isConfigured: false,
    signOut: async () => ({ error: null }),
  }),
}));

import { AppRoutes } from '../App.jsx';

function renderCalendar() {
  return render(
    <MemoryRouter initialEntries={['/cosmic-calendar']}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('CosmicCalendarPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: { date: '2026-12-29', period: 'daily', horoscopes: [] } }),
      })
    );
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders month calendar, handles category filters, month navigation, and missing birth profile prompt', async () => {
    const user = userEvent.setup();
    renderCalendar();

    expect(
      await screen.findByRole('heading', { name: 'Cosmic Calendar' }, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getByText(/Set up My Cosmic Profile/i)).toBeInTheDocument();

    const initialMonth = screen.getByRole('heading', { level: 2, name: /^[A-Z][a-z]+ \d{4}$/ }).textContent;
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    const nextMonth = screen.getByRole('heading', { level: 2, name: /^[A-Z][a-z]+ \d{4}$/ }).textContent;
    expect(nextMonth).not.toBe(initialMonth);

    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByRole('heading', { level: 2, name: /^[A-Z][a-z]+ \d{4}$/ }).textContent).toBe(
      initialMonth
    );

    // Filter down to Lunar Phases only
    await user.click(screen.getByRole('tab', { name: 'Lunar Phases' }));
    expect(screen.getByRole('tab', { name: 'Lunar Phases' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });
});
