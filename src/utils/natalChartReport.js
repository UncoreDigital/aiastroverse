/**
 * Natal chart report façade delegating to the Phase 3 deep synthesis engine
 * (`src/engine/interpretation/natalSynthesis.js`).
 */

import { buildDeepNatalReport } from '../engine/interpretation/natalSynthesis.js';

export function buildPersonalizedReport(chart) {
  return buildDeepNatalReport(chart);
}
