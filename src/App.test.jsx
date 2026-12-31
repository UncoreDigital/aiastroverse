import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('./lib/supabase.js', () => {
  const session = {
    access_token: 'mock-access-token',
    user: {
      id: 'test-user',
      email: 'reader@example.com',
      user_metadata: { full_name: 'Cosmic Reader' },
    },
  };

  return {
    isSupabaseConfigured: true,
    supabase: {
      auth: {
        getSession: async () => ({ data: { session }, error: null }),
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe: () => {} } },
        }),
        signOut: async () => ({ error: null }),
      },
    },
  };
});

import { AppRoutes } from './App.jsx';
import { ZODIAC_SIGNS } from './data/zodiacSigns.js';

function createApiPayload({
  date = '2026-12-28',
  includeLucky = true,
  textSuffix = 'guidance.',
} = {}) {
  return {
    data: {
      date,
      period: 'daily',
      horoscopes: ZODIAC_SIGNS.map((sign, index) => {
        const entry = {
          sign: sign.name,
          horoscope: `${sign.name} daily ${textSuffix}`,
        };

        if (includeLucky) {
          entry.lucky_numbers = [index + 3, index + 15];
          entry.lucky_color = { name: 'Sapphire', hex: '#385CC4' };
        }

        return entry;
      }),
    },
  };
}

function renderAt(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
    vi.stubGlobal('scrollTo', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the app dashboard at / with Palm Reader spotlight, bottom nav, distinct Vedic notice, and no FreeHoroscopeAPI credit', async () => {
    renderAt('/');

    const header = await screen.findByRole('banner');
    expect(within(header).getByText('The Cosmic Daily')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Your hands tell a story.' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Explore Your Palm Reading' })
    ).toHaveAttribute('href', '/palm-reading');
    expect(screen.getByText(/Vedic Astrology \(Jyotish\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Western natal chart/i)).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: /Bottom navigation/i })
    ).toBeInTheDocument();

    // Ensure internal nav links do not use hash URLs
    const navLinks = within(header).getAllByRole('link');
    for (const link of navLinks) {
      expect(link.getAttribute('href') || '').not.toContain('#');
    }

    // Refresh must NOT appear on homepage
    expect(
      screen.queryByRole('button', { name: /refresh daily horoscopes/i })
    ).not.toBeInTheDocument();

    // Original credit replaces FreeHoroscopeAPI
    expect(screen.queryByText(/freehoroscopeapi/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Original daily readings by/i)).toBeInTheDocument();
  });

  it('renders the /explore directory with all tool links and honest Vedic upcoming notice', async () => {
    renderAt('/explore');
    expect(
      await screen.findByRole('heading', { name: 'Explore' })
    ).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByText(/Vedic Astrology \(Jyotish\)/i)).toBeInTheDocument();
    expect(within(main).getByRole('link', { name: /Palm Reader/i })).toHaveAttribute(
      'href',
      '/palm-reading'
    );
    expect(within(main).getByRole('link', { name: /Daily Horoscope/i })).toHaveAttribute(
      'href',
      '/horoscope'
    );
  });

  it('renders all 12 signs in exact order without network requests on /horoscope', async () => {
    renderAt('/horoscope');

    const ariesTitle = await screen.findByRole('heading', { name: /Aries/i });
    expect(ariesTitle).toBeInTheDocument();

    const readingsSection = screen.getByRole('region', { name: 'Daily Readings' });
    const articles = within(readingsSection).getAllByRole('article');
    expect(articles).toHaveLength(12);

    const renderedNames = articles.map((article) => {
      const heading = within(article).getByRole('heading', { level: 3 });
      return heading.querySelector('span')?.textContent;
    });

    expect(renderedNames).toEqual(ZODIAC_SIGNS.map((sign) => sign.name));
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(screen.getByText('Mar 21 – Apr 19')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Pisces zodiac symbol' })).toBeInTheDocument();
  });

  it('does not render a Refresh button in the header or navigation while preserving account controls', async () => {
    renderAt('/horoscope');

    const header = await screen.findByRole('banner');
    expect(
      within(header).queryByRole('button', { name: /refresh daily horoscopes/i })
    ).not.toBeInTheDocument();
    expect(
      within(header).getByRole('button', { name: /account menu/i })
    ).toBeInTheDocument();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('hides Refresh button on non-horoscope routes', async () => {
    renderAt('/compatibility');
    await screen.findByRole('heading', { level: 1, name: 'Zodiac Compatibility' });
    expect(
      screen.queryByRole('button', { name: /refresh daily horoscopes/i })
    ).not.toBeInTheDocument();
  });

  it('supports keyboard-friendly dropdown navigation to Compatibility and displays results', async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    renderAt('/');

    const exploreBtn = await screen.findByRole('button', { name: /Explore Astrology/i });
    await user.click(exploreBtn);
    await user.click(screen.getByRole('menuitem', { name: /Compatibility/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Zodiac Compatibility' })
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Your Sign'), 'virgo');
    await user.selectOptions(screen.getByLabelText('Their Sign'), 'virgo');
    await user.click(screen.getByRole('button', { name: 'Discover Compatibility' }));

    expect(await screen.findByText(/Double Virgo/i)).toBeInTheDocument();
  });

  it('renders Tarot page, reveals the daily card, and filters all 78 cards', async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    renderAt('/tarot');

    expect(
      await screen.findByRole('heading', { name: 'Tarot Card of the Day' })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reveal Card of the Day' }));
    expect(await screen.findByText('Upright Meaning')).toBeInTheDocument();
    expect(screen.getByText('Daily Affirmation')).toBeInTheDocument();

    expect(screen.getByText('Showing 78 of 78 cards')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Major Arcana/i }));
    expect(screen.getByText('Showing 22 of 78 cards')).toBeInTheDocument();
  });

  it('renders Moon Calendar and supports navigating months', async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    renderAt('/moon');

    expect(
      await screen.findByRole('heading', { name: 'Moon Phase Calendar' })
    ).toBeInTheDocument();
    const spotlight = screen.getByRole('region', { name: 'Selected date moon details' });
    expect(within(spotlight).getByText('Illumination')).toBeInTheDocument();

    const prevTitle = screen.getByRole('heading', { level: 2, name: /\d{4}/ }).textContent;
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    const nextTitle = screen.getByRole('heading', { level: 2, name: /\d{4}/ }).textContent;
    expect(nextTitle).not.toBe(prevTitle);
  });

  it('opens the Shareable Horoscope Card modal from /horoscope', async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    renderAt('/horoscope');
    await screen.findByRole('heading', { name: /Aries/i });

    await user.click(
      screen.getByRole('button', { name: /Create shareable horoscope card for Aries/i })
    );

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Shareable Horoscope Card' })
    ).toBeInTheDocument();
  });

  it('calculates My Cosmic Profile on /birth-chart without saving by default and supports opt-in save/delete', async () => {
    const user = userEvent.setup();
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    renderAt('/birth-chart');

    expect(
      await screen.findByRole('heading', { name: 'My Cosmic Profile' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Date of Birth/i), '1996-08-14');
    await user.type(screen.getByLabelText(/Time of Birth/i), '09:30');
    await user.type(screen.getByLabelText(/City of Birth/i), 'Mumbai');
    await user.click(screen.getByRole('option', { name: /^Mumbai, Maharashtra\s+Asia\/Kolkata$/i }));
    await user.click(screen.getByRole('button', { name: 'Calculate My Cosmic Profile' }));

    expect(await screen.findByText(/nothing was saved to your device/i)).toBeInTheDocument();
    expect(window.localStorage.getItem('the-cosmic-daily:cosmic-profile:v1')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Save Locally in Browser' }));
    expect(window.localStorage.getItem('the-cosmic-daily:cosmic-profile:v1')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Delete Saved Profile' }));
    expect(window.localStorage.getItem('the-cosmic-daily:cosmic-profile:v1')).toBeNull();
  });

  it('renders dedicated About, Contact, Coming Soon, and Academy syllabus routes', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    const { unmount } = renderAt('/about');
    expect(await screen.findByRole('heading', { name: 'About The Cosmic Daily' })).toBeInTheDocument();
    unmount();

    const contact = renderAt('/contact');
    expect(await screen.findByRole('heading', { name: 'Contact The Cosmic Daily' })).toBeInTheDocument();
    contact.unmount();

    const journal = renderAt('/journal');
    expect(await screen.findByRole('heading', { name: 'Cosmic Journal' })).toBeInTheDocument();
    expect(screen.getByText(/Coming Soon · Not Yet Implemented/i)).toBeInTheDocument();
    journal.unmount();

    const learn = renderAt('/learn/what-is-astrology');
    expect(await screen.findByRole('heading', { name: 'What Is Astrology?' })).toBeInTheDocument();
    learn.unmount();
  });

  it('renders a proper 404 page for unknown URLs and unknown academy slugs', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload(),
    });

    const unknown = renderAt('/this-page-does-not-exist');
    expect(await screen.findByRole('heading', { name: 'This page could not be found' })).toBeInTheDocument();
    unknown.unmount();

    const badLesson = renderAt('/learn/not-a-real-lesson');
    expect(await screen.findByRole('heading', { name: 'This page could not be found' })).toBeInTheDocument();
    badLesson.unmount();
  });
});
