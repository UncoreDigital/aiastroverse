export const INDIA_TIME_ZONE = 'Asia/Kolkata';

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Returns the YYYY-MM-DD calendar date key for the given instant in Asia/Kolkata.
 */
export function getKolkataDateKey(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: INDIA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value;
  const month = parts.find((part) => part.type === 'month')?.value;
  const day = parts.find((part) => part.type === 'day')?.value;

  if (!year || !month || !day) {
    return '';
  }

  return `${year}-${month}-${day}`;
}

/**
 * Formats an instant into a readable date string in Asia/Kolkata timezone.
 * Example: "Monday, 28 December 2026"
 */
export function formatKolkataDisplayDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: INDIA_TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Checks whether a string is a valid calendar date in YYYY-MM-DD format.
 */
export function isValidIsoDateString(value) {
  if (typeof value !== 'string') return false;
  const match = ISO_DATE_RE.exec(value.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/**
 * Formats a date-only YYYY-MM-DD string from the API without timezone drift.
 * Example: "Monday, 28 December 2026"
 */
export function formatApiReadingDate(isoDateString) {
  if (!isValidIsoDateString(isoDateString)) {
    return isoDateString || '';
  }

  const [year, month, day] = isoDateString.trim().split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(utcDate);
}

/**
 * Computes milliseconds until the next midnight in Asia/Kolkata (+1s buffer).
 * Useful for automatically updating the displayed Indian calendar date if the
 * page remains open across midnight IST.
 */
export function getMsUntilNextKolkataMidnight(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: INDIA_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const hours = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minutes = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const seconds = Number(parts.find((p) => p.type === 'second')?.value ?? 0);

  const elapsedMs = (hours * 3600 + minutes * 60 + seconds) * 1000 + now.getMilliseconds();
  const dayMs = 24 * 60 * 60 * 1000;
  return Math.max(1000, dayMs - elapsedMs + 1000);
}
