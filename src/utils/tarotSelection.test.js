import { describe, expect, it } from 'vitest';
import { TAROT_DECK, TAROT_BY_ID } from '../data/tarotDeck.js';
import { filterTarotDeck, getDailyTarotCard } from './tarotSelection.js';

describe('tarotDeck and tarotSelection', () => {
  it('contains all 78 unique traditional Tarot cards (22 Major + 56 Minor)', () => {
    expect(TAROT_DECK).toHaveLength(78);
    expect(TAROT_BY_ID.size).toBe(78);

    const major = TAROT_DECK.filter((c) => c.arcana === 'major');
    const minor = TAROT_DECK.filter((c) => c.arcana === 'minor');
    expect(major).toHaveLength(22);
    expect(minor).toHaveLength(56);

    for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
      expect(TAROT_DECK.filter((c) => c.suit === suit)).toHaveLength(14);
    }

    for (const card of TAROT_DECK) {
      expect(card.id).toBeTruthy();
      expect(card.name).toBeTruthy();
      expect(card.element).toBeTruthy();
      expect(card.uprightMeaning.length).toBeGreaterThan(15);
      expect(card.reflection.length).toBeGreaterThan(10);
      expect(card.affirmation.length).toBeGreaterThan(10);
      expect(card.keywords.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('returns the exact same card throughout the same Asia/Kolkata day', () => {
    // Both instants are on 2026-12-28 in IST (09:00 IST and 23:45 IST)
    const morningIst = new Date('2026-12-28T03:30:00Z');
    const lateNightIst = new Date('2026-12-28T18:15:00Z');

    const first = getDailyTarotCard(morningIst);
    const second = getDailyTarotCard(lateNightIst);

    expect(first.dateKey).toBe('2026-12-28');
    expect(second.dateKey).toBe('2026-12-28');
    expect(first.card.id).toBe(second.card.id);
    expect(first.index).toBe(second.index);
  });

  it('rolls over to the next India calendar date at UTC 18:30 (midnight IST)', () => {
    const beforeMidnightIst = new Date('2026-12-28T18:29:00Z'); // 23:59 IST Dec 28
    const afterMidnightIst = new Date('2026-12-28T18:31:00Z'); // 00:01 IST Dec 29

    const dayOne = getDailyTarotCard(beforeMidnightIst);
    const dayTwo = getDailyTarotCard(afterMidnightIst);

    expect(dayOne.dateKey).toBe('2026-12-28');
    expect(dayTwo.dateKey).toBe('2026-12-29');
    expect(dayTwo.card.id).not.toBe(dayOne.card.id);
  });

  it('filters deck by suit and keyword search accurately', () => {
    expect(filterTarotDeck('major')).toHaveLength(22);
    expect(filterTarotDeck('cups')).toHaveLength(14);
    expect(filterTarotDeck('all', 'star').some((c) => c.name === 'The Star')).toBe(
      true
    );
    expect(filterTarotDeck('wands', 'Queen')).toHaveLength(1);
  });
});
