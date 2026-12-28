import { describe, expect, it } from 'vitest';
import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { calculateCompatibility } from './compatibility.js';

describe('calculateCompatibility', () => {
  it('supports all 12 signs and all 78 unique unordered pairings', () => {
    const seenKeys = new Set();

    for (let i = 0; i < ZODIAC_SIGNS.length; i += 1) {
      for (let j = i; j < ZODIAC_SIGNS.length; j += 1) {
        const a = ZODIAC_SIGNS[i];
        const b = ZODIAC_SIGNS[j];
        const result = calculateCompatibility(a.id, b.id);

        seenKeys.add(result.pairKey);
        expect(result.scores.overall).toBeGreaterThanOrEqual(52);
        expect(result.scores.overall).toBeLessThanOrEqual(98);
        expect(result.scores.love).toBeGreaterThanOrEqual(52);
        expect(result.scores.love).toBeLessThanOrEqual(98);
        expect(result.scores.friendship).toBeGreaterThanOrEqual(52);
        expect(result.scores.friendship).toBeLessThanOrEqual(98);
        expect(result.scores.communication).toBeGreaterThanOrEqual(52);
        expect(result.scores.communication).toBeLessThanOrEqual(98);
        expect(result.strengths.length).toBeGreaterThanOrEqual(2);
        expect(result.challenges.length).toBeGreaterThanOrEqual(2);
        expect(result.advice.length).toBeGreaterThan(10);
      }
    }

    expect(seenKeys.size).toBe(78);
  });

  it('produces strictly identical results regardless of selection order', () => {
    for (let i = 0; i < ZODIAC_SIGNS.length; i += 1) {
      for (let j = i + 1; j < ZODIAC_SIGNS.length; j += 1) {
        const a = ZODIAC_SIGNS[i].id;
        const b = ZODIAC_SIGNS[j].id;

        expect(calculateCompatibility(a, b)).toEqual(
          calculateCompatibility(b, a)
        );
      }
    }
  });

  it('supports same-sign pairings cleanly', () => {
    for (const sign of ZODIAC_SIGNS) {
      const result = calculateCompatibility(sign.id, sign.id);
      expect(result.isSameSign).toBe(true);
      expect(result.aspect.name).toBe('Conjunction');
      expect(result.signs[0].id).toBe(sign.id);
      expect(result.signs[1].id).toBe(sign.id);
    }
  });

  it('is deterministic and produces higher scores for harmonious trines than tense squares', () => {
    const ariesLeo = calculateCompatibility('aries', 'leo');
    const ariesLeoRepeat = calculateCompatibility('ARIES', ' Leo ');
    const ariesCapricorn = calculateCompatibility('aries', 'capricorn');

    expect(ariesLeo).toEqual(ariesLeoRepeat);
    expect(ariesLeo.aspect.name).toBe('Trine');
    expect(ariesCapricorn.aspect.name).toBe('Square');
    expect(ariesLeo.scores.overall).toBeGreaterThan(
      ariesCapricorn.scores.overall
    );
  });

  it('throws on invalid selections', () => {
    expect(() => calculateCompatibility('', 'aries')).toThrow();
    expect(() => calculateCompatibility('aries', 'unknown')).toThrow();
    expect(() => calculateCompatibility(null, undefined)).toThrow();
  });
});
