import { describe, expect, it } from 'vitest';
import {
  formatApiReadingDate,
  formatKolkataDisplayDate,
  getKolkataDateKey,
  isValidIsoDateString,
} from './dateUtils.js';

describe('dateUtils', () => {
  it('computes the India (Asia/Kolkata) calendar date across UTC midnight boundary', () => {
    // 2026-12-28 19:00 UTC is 2026-12-29 00:30 IST
    const instant = new Date('2026-12-28T19:00:00Z');
    expect(getKolkataDateKey(instant)).toBe('2026-12-29');
    expect(formatKolkataDisplayDate(instant)).toContain('29');
    expect(formatKolkataDisplayDate(instant)).toContain('December');
    expect(formatKolkataDisplayDate(instant)).toContain('2026');
  });

  it('formats API date-only strings without timezone drift', () => {
    expect(formatApiReadingDate('2026-12-28')).toMatch(/28.*December.*2026/);
  });

  it('validates ISO date strings strictly', () => {
    expect(isValidIsoDateString('2026-12-28')).toBe(true);
    expect(isValidIsoDateString('2024-02-29')).toBe(true);
    expect(isValidIsoDateString('2026-02-29')).toBe(false);
    expect(isValidIsoDateString('28-12-2026')).toBe(false);
    expect(isValidIsoDateString('')).toBe(false);
  });
});
