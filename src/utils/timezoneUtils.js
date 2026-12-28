import tzlookup from 'tz-lookup';

/**
 * Resolves an IANA timezone ID offline from real latitude/longitude coordinates
 * using tz-lookup (CC0 public domain).
 */
export function lookupTimezoneFromCoords(lat, lon) {
  if (
    typeof lat !== 'number' ||
    typeof lon !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    throw new Error('Latitude must be between -90 and 90, and longitude between -180 and 180.');
  }

  return tzlookup(lat, lon);
}

/**
 * Checks whether an IANA timezone ID is valid in this runtime.
 */
export function isValidTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || !timeZone.trim()) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timeZone.trim() });
    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts wall-clock date/time components for a UTC instant rendered inside `timeZone`.
 */
function getZonedParts(utcDate, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(utcDate);
  const read = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour: read('hour') % 24,
    minute: read('minute'),
    second: read('second'),
  };
}

/**
 * Computes the UTC offset in minutes (local - UTC) for an instant in `timeZone`.
 * Positive east of Greenwich (e.g., Asia/Kolkata = +330), negative west (e.g., EDT = -240).
 */
export function getTimeZoneOffsetMinutes(utcDate, timeZone) {
  const zoned = getZonedParts(utcDate, timeZone);
  const asUtcMs = Date.UTC(
    zoned.year,
    zoned.month - 1,
    zoned.day,
    zoned.hour,
    zoned.minute,
    zoned.second
  );
  return Math.round((asUtcMs - utcDate.getTime()) / 60000);
}

/**
 * Converts a local birth wall-clock date & time in an IANA timezone to the exact UTC Date,
 * honoring historical standard time and daylight-saving rules via Intl's IANA TZDB.
 */
export function localDateTimeToUtc({
  year,
  month,
  day,
  hour = 12,
  minute = 0,
  timeZone,
}) {
  if (!isValidTimeZone(timeZone)) {
    throw new Error(`Invalid timezone identifier: "${timeZone}".`);
  }

  const targetAsUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  // Two-pass fixed-point iteration handles DST boundaries cleanly.
  let guess = new Date(targetAsUtcMs);
  let offset1 = getTimeZoneOffsetMinutes(guess, timeZone);
  guess = new Date(targetAsUtcMs - offset1 * 60000);
  const offset2 = getTimeZoneOffsetMinutes(guess, timeZone);

  if (offset2 !== offset1) {
    guess = new Date(targetAsUtcMs - offset2 * 60000);
  }

  const finalOffsetMinutes = getTimeZoneOffsetMinutes(guess, timeZone);
  const resolved = getZonedParts(guess, timeZone);
  const dstTransitionWarning =
    resolved.hour !== hour ||
    resolved.minute !== minute ||
    resolved.day !== day;

  return {
    utcDate: guess,
    offsetMinutes: finalOffsetMinutes,
    offsetLabel: formatUtcOffset(finalOffsetMinutes),
    dstTransitionWarning,
    timeZone,
  };
}

/**
 * Formats an offset in minutes as "UTC+05:30" or "UTC-04:00".
 */
export function formatUtcOffset(offsetMinutes) {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(Math.round(offsetMinutes));
  const hrs = String(Math.floor(abs / 60)).padStart(2, '0');
  const mins = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hrs}:${mins}`;
}
