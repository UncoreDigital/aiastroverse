import { ZODIAC_BY_ID, ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { isValidIsoDateString } from '../utils/dateUtils.js';

export const HOROSCOPE_API_URL =
  'https://www.freehoroscopeapi.com/api/v1/get-horoscope/all?period=daily';

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/**
 * Custom error class for API and payload validation errors.
 */
export class HoroscopeApiError extends Error {
  constructor(message, code = 'API_ERROR') {
    super(message);
    this.name = 'HoroscopeApiError';
    this.code = code;
  }
}

/**
 * Normalizes the lucky_numbers field from the API.
 * Returns a clean array of numbers, or null if absent/empty/invalid.
 */
function normalizeLuckyNumbers(value) {
  if (!Array.isArray(value)) return null;

  const numbers = value.filter(
    (item) => typeof item === 'number' && Number.isFinite(item)
  );

  return numbers.length > 0 ? numbers : null;
}

/**
 * Normalizes the lucky_color field from the API.
 * Expected shape: { name: string, hex?: string }
 * Returns { name, hex } (with hex null if invalid/absent), or null if absent.
 */
function normalizeLuckyColor(value) {
  if (!value) return null;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? { name: trimmed, hex: null } : null;
  }

  if (typeof value === 'object' && typeof value.name === 'string') {
    const name = value.name.trim();
    if (!name) return null;

    const rawHex = typeof value.hex === 'string' ? value.hex.trim() : '';
    const hex = HEX_COLOR_RE.test(rawHex) ? rawHex : null;
    return { name, hex };
  }

  return null;
}

/**
 * Validates and normalizes the raw FreeHoroscopeAPI response payload.
 * Maps readings onto the canonical 12-sign order defined in ZODIAC_SIGNS.
 * Never fabricates missing predictions or lucky attributes.
 */
export function parseHoroscopeResponse(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HoroscopeApiError(
      'Received an unexpected response format from the horoscope service.',
      'INVALID_PAYLOAD'
    );
  }

  const data = payload.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HoroscopeApiError(
      'The horoscope response is missing its reading data.',
      'MISSING_DATA'
    );
  }

  const rawDate = typeof data.date === 'string' ? data.date.trim() : '';
  if (!isValidIsoDateString(rawDate)) {
    throw new HoroscopeApiError(
      'The horoscope response did not include a valid reading date.',
      'INVALID_DATE'
    );
  }

  if (!Array.isArray(data.horoscopes) || data.horoscopes.length === 0) {
    throw new HoroscopeApiError(
      'No zodiac readings were included in the response.',
      'EMPTY_HOROSCOPES'
    );
  }

  const readingsById = new Map();

  for (const entry of data.horoscopes) {
    if (!entry || typeof entry !== 'object') continue;

    const signId =
      typeof entry.sign === 'string' ? entry.sign.trim().toLowerCase() : '';
    if (!ZODIAC_BY_ID.has(signId)) continue;

    const horoscopeText =
      typeof entry.horoscope === 'string' ? entry.horoscope.trim() : '';
    if (!horoscopeText) continue;

    // Keep the first valid reading if duplicates occur.
    if (readingsById.has(signId)) continue;

    readingsById.set(signId, {
      id: signId,
      horoscope: horoscopeText,
      luckyNumbers: normalizeLuckyNumbers(entry.lucky_numbers),
      luckyColor: normalizeLuckyColor(entry.lucky_color),
    });
  }

  if (readingsById.size === 0) {
    throw new HoroscopeApiError(
      'Could not find valid readings for any Western zodiac sign.',
      'NO_VALID_READINGS'
    );
  }

  const readings = ZODIAC_SIGNS.map((sign) => ({
    ...sign,
    reading: readingsById.get(sign.id) ?? null,
  }));

  const missingSigns = readings
    .filter((item) => item.reading === null)
    .map((item) => item.name);

  return {
    date: rawDate,
    period: typeof data.period === 'string' ? data.period.trim() : 'daily',
    readings,
    availableCount: readingsById.size,
    missingSigns,
  };
}

/**
 * Fetches all 12 daily horoscopes in a single GET request.
 */
export async function fetchDailyHoroscopes({
  signal,
  fresh = false,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new HoroscopeApiError(
      'Network fetching is unavailable in this environment.',
      'FETCH_UNAVAILABLE'
    );
  }

  let response;
  try {
    response = await fetchImpl(HOROSCOPE_API_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      cache: fresh ? 'no-store' : 'default',
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error;
    }
    throw new HoroscopeApiError(
      'Unable to reach the horoscope service right now. Please check your connection and try again.',
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    throw new HoroscopeApiError(
      `The horoscope service returned an error (HTTP ${response.status}). Please try again shortly.`,
      'HTTP_ERROR'
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new HoroscopeApiError(
      'The horoscope service returned unreadable data. Please try again.',
      'INVALID_JSON'
    );
  }

  return parseHoroscopeResponse(payload);
}
