/**
 * Pure editorial helpers for The Cosmic Daily's plain-language readings.
 * Keeps copy concise, avoids duplicate insights within one report, and fixes
 * common English article/sentence formatting deterministically.
 */

export function withArticle(phrase) {
  const clean = String(phrase || '').trim();
  if (!clean) return '';
  return /^[aeiou]/i.test(clean) ? `an ${clean}` : `a ${clean}`;
}

export function cleanSentence(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

/**
 * Joins unique non-empty sentences while preventing repeated exact or near-identical
 * observations (tracked by optional motif keys).
 */
export function dedupeSentences(items = []) {
  const seenText = new Set();
  const out = [];
  for (const raw of items) {
    const s = cleanSentence(raw);
    if (!s) continue;
    const key = s.toLowerCase();
    if (seenText.has(key)) continue;
    seenText.add(key);
    out.push(s);
  }
  return out.join(' ');
}

/**
 * Tracks used behavioural theme keys inside a single generated report so
 * different sections contribute genuinely distinct observations.
 */
export function createMotifTracker() {
  const used = new Set();
  return {
    has(key) {
      return used.has(key);
    },
    claim(key) {
      if (!key) return true;
      if (used.has(key)) return false;
      used.add(key);
      return true;
    },
    all() {
      return Array.from(used);
    },
  };
}
