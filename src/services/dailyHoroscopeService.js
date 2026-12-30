/**
 * Daily horoscope service delegating directly to the Phase 2 astronomy-driven
 * transit engine (`src/engine/transits/dailyTransitHoroscope.js`).
 *
 * - Zero external network requests and zero static rotating horoscope strings.
 * - Uses canonical 12:00 IST (06:30 UTC) snapshot for each Asia/Kolkata date key.
 * - Deterministic and cached by `(dateKey, utcIso)`.
 */

import {
  DAILY_HOROSCOPE_SOURCE,
  clearDailyHoroscopeCache,
  getTransitDailyHoroscopes,
} from '../engine/transits/dailyTransitHoroscope.js';
import { getKolkataDateKey } from '../utils/dateUtils.js';

export { DAILY_HOROSCOPE_SOURCE, clearDailyHoroscopeCache };

export function getDailyHoroscopesForDate(dateKey = getKolkataDateKey(new Date())) {
  return getTransitDailyHoroscopes(dateKey);
}
