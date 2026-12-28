/**
 * Strictly opt-in local browser storage for a visitor's Cosmic Profile.
 * - Never sends birth data to any external server or database.
 * - Never auto-saves without explicit user consent.
 * - Never logs personal birth information to the browser console.
 */
export const PROFILE_STORAGE_KEY = 'the-cosmic-daily:cosmic-profile:v1';

export function loadSavedProfile(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function') return null;

  try {
    const raw = storage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.dateOfBirth !== 'string' ||
      typeof parsed.city !== 'string' ||
      typeof parsed.country !== 'string' ||
      typeof parsed.lat !== 'number' ||
      typeof parsed.lon !== 'number' ||
      typeof parsed.timeZone !== 'string'
    ) {
      return null;
    }

    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      dateOfBirth: parsed.dateOfBirth,
      timeOfBirth: typeof parsed.timeOfBirth === 'string' ? parsed.timeOfBirth : '12:00',
      timeUnknown: Boolean(parsed.timeUnknown),
      city: parsed.city,
      country: parsed.country,
      lat: parsed.lat,
      lon: parsed.lon,
      timeZone: parsed.timeZone,
      customCoords: Boolean(parsed.customCoords),
      savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
    };
  } catch {
    return null;
  }
}

export function saveProfileLocally(profileInput, storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== 'function') {
    throw new Error('Local browser storage is unavailable.');
  }

  const record = {
    name: String(profileInput.name || '').trim(),
    dateOfBirth: profileInput.dateOfBirth,
    timeOfBirth: profileInput.timeUnknown ? '' : profileInput.timeOfBirth || '12:00',
    timeUnknown: Boolean(profileInput.timeUnknown),
    city: String(profileInput.city || '').trim(),
    country: String(profileInput.country || '').trim(),
    lat: profileInput.lat,
    lon: profileInput.lon,
    timeZone: profileInput.timeZone,
    customCoords: Boolean(profileInput.customCoords),
    savedAt: new Date().toISOString(),
  };

  storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(record));
  return record;
}

export function deleteSavedProfile(storage = globalThis.localStorage) {
  if (!storage || typeof storage.removeItem !== 'function') return false;
  try {
    storage.removeItem(PROFILE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
