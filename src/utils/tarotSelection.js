import { TAROT_DECK } from '../data/tarotDeck.js';
import { getKolkataDateKey } from './dateUtils.js';

/**
 * Deterministic 32-bit FNV-1a string hash.
 * Ensures the daily card stays identical across refreshes for the entire
 * Indian calendar day (Asia/Kolkata) and rolls over cleanly at midnight IST.
 */
export function hashDateSeed(seed) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Returns the deterministic Tarot Card of the Day for the supplied instant
 * (or date key string in YYYY-MM-DD format) using Asia/Kolkata timezone.
 */
export function getDailyTarotCard(dateOrKey = new Date()) {
  const dateKey =
    typeof dateOrKey === 'string'
      ? dateOrKey.trim()
      : getKolkataDateKey(dateOrKey);

  const safeKey = dateKey || getKolkataDateKey(new Date());
  const index = hashDateSeed(`the-cosmic-daily:tarot:${safeKey}`) % TAROT_DECK.length;

  return {
    dateKey: safeKey,
    index,
    card: TAROT_DECK[index],
  };
}

/**
 * Filters the 78-card collection by suit/arcana tab and optional search query.
 */
export function filterTarotDeck(suitFilter = 'all', query = '') {
  const normalizedQuery = typeof query === 'string' ? query.trim().toLowerCase() : '';

  return TAROT_DECK.filter((card) => {
    const matchesSuit =
      suitFilter === 'all' ||
      (suitFilter === 'major' && card.arcana === 'major') ||
      card.suit === suitFilter;

    if (!matchesSuit) return false;
    if (!normalizedQuery) return true;

    return (
      card.name.toLowerCase().includes(normalizedQuery) ||
      card.element.toLowerCase().includes(normalizedQuery) ||
      card.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  });
}
