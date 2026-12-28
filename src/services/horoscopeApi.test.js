import { describe, expect, it, vi } from 'vitest';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import {
  HOROSCOPE_API_URL,
  HoroscopeApiError,
  fetchDailyHoroscopes,
  parseHoroscopeResponse,
} from './horoscopeApi.js';

function buildFullPayload(overrides = {}) {
  const horoscopes = ZODIAC_SIGNS.map((sign, index) => ({
    sign: sign.name,
    horoscope: `Sample reading for ${sign.name}.`,
    lucky_numbers: [index + 1, index + 11, index + 21],
    lucky_color: {
      name: 'Gold',
      hex: '#DFC07A',
    },
  }));

  return {
    data: {
      date: '2026-12-28',
      period: 'daily',
      horoscopes,
      ...overrides,
    },
  };
}

describe('parseHoroscopeResponse', () => {
  it('maps shuffled API readings into the canonical 12-sign order', () => {
    const payload = buildFullPayload();
    payload.data.horoscopes = [...payload.data.horoscopes].reverse();
    payload.data.horoscopes[0].sign = 'pisces';
    payload.data.horoscopes[11].sign = 'ARIES';

    const result = parseHoroscopeResponse(payload);

    expect(result.date).toBe('2026-12-28');
    expect(result.period).toBe('daily');
    expect(result.availableCount).toBe(12);
    expect(result.missingSigns).toEqual([]);
    expect(result.readings.map((item) => item.name)).toEqual(
      ZODIAC_SIGNS.map((sign) => sign.name)
    );
    expect(result.readings[0].reading.horoscope).toBe(
      'Sample reading for Aries.'
    );
    expect(result.readings[11].reading.luckyNumbers).toEqual([12, 22, 32]);
    expect(result.readings[11].reading.luckyColor).toEqual({
      name: 'Gold',
      hex: '#DFC07A',
    });
  });

  it('omits missing or invalid lucky fields and strips unsafe hex values', () => {
    const payload = buildFullPayload({
      horoscopes: [
        {
          sign: 'Aries',
          horoscope: 'Stay focused today.',
          lucky_numbers: ['invalid', NaN],
          lucky_color: { name: 'Amber', hex: 'not-a-hex' },
        },
        {
          sign: 'Taurus',
          horoscope: 'Enjoy a calm evening.',
        },
      ],
    });

    const result = parseHoroscopeResponse(payload);
    const aries = result.readings.find((r) => r.id === 'aries');
    const taurus = result.readings.find((r) => r.id === 'taurus');

    expect(aries.reading.luckyNumbers).toBeNull();
    expect(aries.reading.luckyColor).toEqual({ name: 'Amber', hex: null });
    expect(taurus.reading.luckyNumbers).toBeNull();
    expect(taurus.reading.luckyColor).toBeNull();
  });

  it('records missing signs honestly without fabricating readings', () => {
    const payload = buildFullPayload({
      horoscopes: [
        {
          sign: 'Leo',
          horoscope: 'Lead with patience.',
        },
        {
          sign: 'UnknownSign',
          horoscope: 'Should be ignored.',
        },
      ],
    });

    const result = parseHoroscopeResponse(payload);
    const leo = result.readings.find((r) => r.id === 'leo');
    const virgo = result.readings.find((r) => r.id === 'virgo');

    expect(result.availableCount).toBe(1);
    expect(result.missingSigns).toHaveLength(11);
    expect(result.missingSigns).not.toContain('Leo');
    expect(leo.reading.horoscope).toBe('Lead with patience.');
    expect(virgo.reading).toBeNull();
  });

  it.each([
    ['null payload', null],
    ['missing data object', {}],
    ['invalid date', { data: { date: '2026-02-30', horoscopes: [{ sign: 'Aries', horoscope: 'Hi' }] } }],
    ['empty horoscopes array', { data: { date: '2026-12-28', horoscopes: [] } }],
    ['no valid zodiac entries', { data: { date: '2026-12-28', horoscopes: [{ sign: 'Ophiuchus', horoscope: 'Hi' }] } }],
  ])('throws HoroscopeApiError for %s', (_label, badPayload) => {
    expect(() => parseHoroscopeResponse(badPayload)).toThrow(HoroscopeApiError);
  });
});

describe('fetchDailyHoroscopes', () => {
  it('fetches all signs in a single GET request and uses no-store when fresh', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => buildFullPayload(),
    });

    const result = await fetchDailyHoroscopes({
      fresh: true,
      fetchImpl: mockFetch,
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      HOROSCOPE_API_URL,
      expect.objectContaining({ method: 'GET', cache: 'no-store' })
    );
    expect(result.availableCount).toBe(12);
  });

  it('throws descriptive error on non-OK HTTP status', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
    });

    await expect(fetchDailyHoroscopes({ fetchImpl: mockFetch })).rejects.toThrow(
      /HTTP 503/
    );
  });

  it('throws descriptive error on invalid JSON', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });

    await expect(fetchDailyHoroscopes({ fetchImpl: mockFetch })).rejects.toThrow(
      /unreadable data/i
    );
  });
});
