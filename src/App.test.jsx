import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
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

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('displays loading state while fetching daily horoscopes', () => {
    globalThis.fetch.mockReturnValue(new Promise(() => {}));

    render(<App />);

    const header = screen.getByRole('banner');
    expect(within(header).getByText('The Cosmic Daily')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Your day, written in the stars.' })
    ).toBeInTheDocument();
    expect(screen.getByText(/consulting the constellations/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Powered by FreeHoroscopeAPI' })
    ).toHaveAttribute('href', 'https://freehoroscopeapi.com');
  });

  it('renders all 12 signs in exact order with API content and lucky details', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload({ date: '2026-12-28' }),
    });

    render(<App />);

    const ariesTitle = await screen.findByRole('heading', { name: /Aries/i });
    expect(ariesTitle).toBeInTheDocument();

    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(12);

    const renderedNames = articles.map((article) => {
      const heading = within(article).getByRole('heading', { level: 3 });
      return heading.querySelector('span')?.textContent;
    });

    expect(renderedNames).toEqual(ZODIAC_SIGNS.map((sign) => sign.name));
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);

    expect(screen.getByText('Aries daily guidance.')).toBeInTheDocument();
    expect(screen.getByText('Mar 21 – Apr 19')).toBeInTheDocument();
    expect(screen.getAllByText('Sapphire')).toHaveLength(12);
    expect(screen.getByRole('img', { name: 'Pisces zodiac symbol' })).toBeInTheDocument();
  });

  it('hides lucky details cleanly when omitted by the API', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload({ includeLucky: false }),
    });

    render(<App />);

    await screen.findByText('Aries daily guidance.');
    expect(screen.queryByText(/lucky numbers/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/lucky colour/i)).not.toBeInTheDocument();
  });

  it('distinguishes API reading date from local Indian date when they differ', async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => createApiPayload({ date: '2026-01-01' }),
    });

    render(<App />);

    await screen.findByText('Aries daily guidance.');
    expect(
      screen.getByText(/differs from the API’s current reading date/i)
    ).toBeInTheDocument();
  });

  it('shows error state on failure and recovers when Retry is clicked', async () => {
    const user = userEvent.setup();
    globalThis.fetch
      .mockRejectedValueOnce(new TypeError('Network down'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => createApiPayload({ textSuffix: 'retry success.' }),
      });

    render(<App />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/unable to reach the horoscope service/i);

    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(
      await screen.findByText('Aries daily retry success.')
    ).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledTimes(2);
  });

  it('fetches fresh data on Refresh and keeps last readings if refresh fails', async () => {
    const user = userEvent.setup();
    globalThis.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => createApiPayload({ textSuffix: 'initial reading.' }),
      })
      .mockRejectedValueOnce(new TypeError('Temporary outage'));

    render(<App />);

    await screen.findByText('Aries daily initial reading.');

    await user.click(
      screen.getByRole('button', { name: /refresh daily horoscopes/i })
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/could not refresh readings/i);
    expect(screen.getByText('Aries daily initial reading.')).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenNthCalledWith(
      2,
      expect.any(String),
      expect.objectContaining({ cache: 'no-store' })
    );
  });
});
