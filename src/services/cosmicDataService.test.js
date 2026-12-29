import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = vi.hoisted(() => ({
  isConfigured: true,
  from: vi.fn(),
}));

vi.mock('../lib/supabase.js', () => ({
  get isSupabaseConfigured() {
    return mockState.isConfigured;
  },
  get supabase() {
    return mockState.isConfigured ? { from: mockState.from } : null;
  },
}));

import {
  deleteBirthProfile,
  deleteCompatibilityReport,
  deleteSavedHoroscope,
  deleteTarotReading,
  fetchBirthProfile,
  fetchCompatibilityReports,
  fetchSavedHoroscopes,
  fetchTarotHistory,
  fetchUserProfile,
  NOT_CONFIGURED_MESSAGE,
  saveCompatibilityReport,
  saveHoroscopeReading,
  saveTarotReading,
  upsertBirthProfile,
  upsertUserProfile,
} from './cosmicDataService.js';

function createQueryBuilder(resolved) {
  const builder = {
    select: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    upsert: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(async () => resolved),
    single: vi.fn(async () => resolved),
    maybeSingle: vi.fn(async () => resolved),
    then: (resolve, reject) => Promise.resolve(resolved).then(resolve, reject),
  };
  return builder;
}

describe('cosmicDataService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockState.isConfigured = true;
  });

  it('handles missing Supabase configuration gracefully without throwing or storing locally', async () => {
    mockState.isConfigured = false;

    const profile = await fetchUserProfile('u-1');
    expect(profile.configured).toBe(false);
    expect(profile.error).toBe(NOT_CONFIGURED_MESSAGE);

    const saved = await saveHoroscopeReading({
      userId: 'u-1',
      signData: { id: 'aries', name: 'Aries', reading: { horoscope: 'Hi' } },
      readingDate: '2026-12-29',
    });
    expect(saved.configured).toBe(false);
    expect(saved.data).toBeNull();
    expect(mockState.from).not.toHaveBeenCalled();
  });

  it('fetches and upserts user profile and birth profile rows accurately', async () => {
    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          id: 'u-1',
          email: 'a@example.com',
          display_name: 'Aria',
          created_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-02T00:00:00Z',
        },
        error: null,
      })
    );
    const prof = await fetchUserProfile('u-1');
    expect(prof.data.displayName).toBe('Aria');

    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          id: 'u-1',
          email: 'a@example.com',
          display_name: 'Aria Nova',
          created_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-03T00:00:00Z',
        },
        error: null,
      })
    );
    const updated = await upsertUserProfile({
      userId: 'u-1',
      email: 'a@example.com',
      displayName: 'Aria Nova',
    });
    expect(updated.data.displayName).toBe('Aria Nova');

    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          user_id: 'u-1',
          display_name: '',
          date_of_birth: '1996-08-14',
          time_of_birth: '09:30:00',
          time_unknown: false,
          city: 'Mumbai',
          country: 'India',
          latitude: 19.076,
          longitude: 72.8777,
          timezone: 'Asia/Kolkata',
          custom_coords: false,
        },
        error: null,
      })
    );
    const birth = await upsertBirthProfile({
      userId: 'u-1',
      birthInput: {
        dateOfBirth: '1996-08-14',
        timeOfBirth: '09:30',
        timeUnknown: false,
        city: 'Mumbai',
        country: 'India',
        lat: 19.076,
        lon: 72.8777,
        timeZone: 'Asia/Kolkata',
      },
    });
    expect(birth.data.city).toBe('Mumbai');
    expect(birth.data.timeOfBirth).toBe('09:30');

    mockState.from.mockImplementationOnce(() => createQueryBuilder({ error: null }));
    const del = await deleteBirthProfile('u-1');
    expect(del.data).toBe(true);
  });

  it('saves, fetches, detects duplicates, and deletes horoscopes, tarot & compatibility reports', async () => {
    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          id: 'h-1',
          user_id: 'u-1',
          sign_id: 'aries',
          sign_name: 'Aries',
          horoscope_text: 'Stay bright.',
          reading_date: '2026-12-29',
          source: 'FreeHoroscopeAPI',
        },
        error: null,
      })
    );
    const h = await saveHoroscopeReading({
      userId: 'u-1',
      signData: { id: 'aries', name: 'Aries', reading: { horoscope: 'Stay bright.' } },
      readingDate: '2026-12-29',
    });
    expect(h.data.id).toBe('h-1');

    // Duplicate constraint error mapping
    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: null,
        error: { code: '23505', message: 'duplicate key value' },
      })
    );
    const dup = await saveHoroscopeReading({
      userId: 'u-1',
      signData: { id: 'aries', name: 'Aries', reading: { horoscope: 'Stay bright.' } },
      readingDate: '2026-12-29',
    });
    expect(dup.error).toMatch(/already saved/i);

    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: [
          {
            id: 't-1',
            user_id: 'u-1',
            card_id: 'major-17-star',
            card_name: 'The Star',
            arcana: 'major',
            suit: 'major',
            orientation: 'upright',
            interpretation: 'Hope returns.',
            draw_date: '2026-12-29',
          },
        ],
        error: null,
      })
    );
    const tarotList = await fetchTarotHistory('u-1');
    expect(tarotList.data[0].cardName).toBe('The Star');

    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          id: 't-2',
          user_id: 'u-1',
          card_id: 'major-19-sun',
          card_name: 'The Sun',
          arcana: 'major',
          suit: 'major',
          orientation: 'upright',
          interpretation: 'Warm clarity.',
          draw_date: '2026-12-29',
        },
        error: null,
      })
    );
    const tSave = await saveTarotReading({
      userId: 'u-1',
      card: { id: 'major-19-sun', name: 'The Sun', uprightMeaning: 'Warm clarity.' },
      drawDate: '2026-12-29',
    });
    expect(tSave.data.cardId).toBe('major-19-sun');

    mockState.from.mockImplementationOnce(() =>
      createQueryBuilder({
        data: {
          id: 'c-1',
          user_id: 'u-1',
          first_sign_id: 'aries',
          first_sign_name: 'Aries',
          second_sign_id: 'leo',
          second_sign_name: 'Leo',
          overall_score: 91,
          love_score: 90,
          friendship_score: 95,
          communication_score: 88,
          score_label: 'Celestial Harmony',
          summary: 'Vibrant bond.',
          report_details: {},
        },
        error: null,
      })
    );
    const cSave = await saveCompatibilityReport({
      userId: 'u-1',
      result: {
        signs: [
          { id: 'aries', name: 'Aries' },
          { id: 'leo', name: 'Leo' },
        ],
        scores: { overall: 91, love: 90, friendship: 95, communication: 88 },
        scoreLabel: 'Celestial Harmony',
        summary: 'Vibrant bond.',
      },
    });
    expect(cSave.data.overallScore).toBe(91);

    mockState.from.mockImplementationOnce(() => createQueryBuilder({ data: [], error: null }));
    expect((await fetchSavedHoroscopes('u-1')).data).toEqual([]);
    mockState.from.mockImplementationOnce(() => createQueryBuilder({ data: null, error: null }));
    expect((await fetchBirthProfile('u-1')).data).toBeNull();
    mockState.from.mockImplementationOnce(() => createQueryBuilder({ data: [], error: null }));
    expect((await fetchCompatibilityReports('u-1')).data).toEqual([]);
    mockState.from.mockImplementationOnce(() => createQueryBuilder({ error: null }));
    expect((await deleteSavedHoroscope({ userId: 'u-1', id: 'h-1' })).data).toBe(true);
    mockState.from.mockImplementationOnce(() => createQueryBuilder({ error: null }));
    expect((await deleteTarotReading({ userId: 'u-1', id: 't-1' })).data).toBe(true);
    mockState.from.mockImplementationOnce(() => createQueryBuilder({ error: null }));
    expect((await deleteCompatibilityReport({ userId: 'u-1', id: 'c-1' })).data).toBe(true);
  });
});
