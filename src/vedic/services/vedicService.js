/**
 * Unified Vedic Astrology (Jyotish) service orchestrator & future API adapter.
 *
 * Defaults to 100% offline deterministic computation (`astronomy-engine` + Lahiri ayanamsa)
 * with zero birth details transmitted off-device. A backend-proxied authoritative API
 * (e.g., Swiss Ephemeris microservice or Prokerala) can be wired here later without
 * changing any UI components.
 */

import { getKolkataDateKey } from '../../utils/dateUtils.js';
import { calculateD1RashiChart } from '../charts/rashiChart.js';
import { calculateD9NavamsaChart } from '../charts/navamsaChart.js';
import { calculateVimshottariDasha } from '../dasha/vimshottariDasha.js';
import { calculateVedicGochar } from '../transits/gocharEngine.js';
import { buildVedicInterpretation } from '../interpretation/vedicInterpreter.js';

export const VEDIC_PROVIDER_INFO = Object.freeze({
  id: 'offline-lahiri-ephemeris',
  label: 'Offline Lahiri Ephemeris (astronomy-engine)',
  requiresCredentials: false,
  ayanamsa: 'Lahiri / Chitrapaksha (IAE J2000 mean)',
});

/**
 * Computes a complete Vedic Kundli bundle (D1 + D9 + Vimshottari Dasha + Gochar + Interpretation).
 */
export function buildFullVedicKundli(birthInput, dateKey = getKolkataDateKey(new Date())) {
  const d1 = calculateD1RashiChart(birthInput);
  const d9 = calculateD9NavamsaChart(d1);
  const dashaDate = (() => {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
  })();
  const dasha = calculateVimshottariDasha(d1, dashaDate);
  const gochar = calculateVedicGochar(d1, dateKey);
  const interpretation = buildVedicInterpretation({ d1, d9, dasha, gochar });

  return {
    provider: VEDIC_PROVIDER_INFO,
    d1,
    d9,
    dasha,
    gochar,
    interpretation,
  };
}
