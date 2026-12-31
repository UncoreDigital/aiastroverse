import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

export const NOT_CONFIGURED_MESSAGE =
  'Cloud data persistence is not configured yet. Connect your Supabase project environment variables to save and sync your records.';

function notConfiguredResult(fallbackData = null) {
  return {
    configured: false,
    data: fallbackData,
    error: NOT_CONFIGURED_MESSAGE,
  };
}

function formatDbError(error, fallback) {
  if (!error) return fallback;
  if (error.code === '23505') {
    return 'This reading is already saved in your collection.';
  }
  const message = String(error.message || '').trim();
  return message || fallback;
}

export function isPersistenceConfigured() {
  return Boolean(isSupabaseConfigured && supabase);
}

/* ---------- Profiles ---------- */

export async function fetchUserProfile(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };

  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, display_name, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return { configured: true, data: null, error: formatDbError(error, 'Could not load profile.') };
  }

  return {
    configured: true,
    data: data
      ? {
          id: data.id,
          email: data.email || '',
          displayName: data.display_name || '',
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        }
      : null,
    error: null,
  };
}

export async function upsertUserProfile({ userId, email, displayName }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };

  const cleanName = String(displayName || '').trim();
  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: userId,
        email: email || null,
        display_name: cleanName,
      },
      { onConflict: 'id' }
    )
    .select('id, email, display_name, created_at, updated_at')
    .single();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not save your profile changes.'),
    };
  }

  return {
    configured: true,
    data: {
      id: data.id,
      email: data.email || '',
      displayName: data.display_name || '',
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
    error: null,
  };
}

/* ---------- Birth Profiles ---------- */

function mapBirthRow(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    name: row.display_name || '',
    dateOfBirth: row.date_of_birth,
    timeOfBirth: row.time_unknown || !row.time_of_birth ? '' : String(row.time_of_birth).slice(0, 5),
    timeUnknown: Boolean(row.time_unknown),
    city: row.city,
    state: row.state || '',
    district: row.district || '',
    taluka: row.taluka || '',
    country: row.country,
    lat: Number(row.latitude),
    lon: Number(row.longitude),
    timeZone: row.timezone,
    coordQuality: row.coord_quality || '',
    customCoords: Boolean(row.custom_coords),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchBirthProfile(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };

  const { data, error } = await supabase
    .from('birth_profiles')
    .select(
      'user_id, display_name, date_of_birth, time_of_birth, time_unknown, city, state, district, taluka, country, latitude, longitude, timezone, coord_quality, custom_coords, created_at, updated_at'
    )
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not load your saved birth profile.'),
    };
  }

  return { configured: true, data: mapBirthRow(data), error: null };
}

export async function upsertBirthProfile({ userId, birthInput }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };

  const payload = {
    user_id: userId,
    display_name: String(birthInput.name || '').trim(),
    date_of_birth: birthInput.dateOfBirth,
    time_of_birth: birthInput.timeUnknown ? null : birthInput.timeOfBirth || null,
    time_unknown: Boolean(birthInput.timeUnknown),
    city: String(birthInput.city || '').trim(),
    state: String(birthInput.state || '').trim(),
    district: String(birthInput.district || '').trim(),
    taluka: String(birthInput.taluka || '').trim(),
    country: String(birthInput.country || '').trim(),
    latitude: birthInput.lat,
    longitude: birthInput.lon,
    timezone: birthInput.timeZone,
    coord_quality: ['settlement', 'admin_center', 'area_center'].includes(
      birthInput.coordQuality
    )
      ? birthInput.coordQuality
      : '',
    custom_coords: Boolean(birthInput.customCoords),
  };

  const { data, error } = await supabase
    .from('birth_profiles')
    .upsert(payload, { onConflict: 'user_id' })
    .select(
      'user_id, display_name, date_of_birth, time_of_birth, time_unknown, city, state, district, taluka, country, latitude, longitude, timezone, coord_quality, custom_coords, created_at, updated_at'
    )
    .single();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not save your birth profile.'),
    };
  }

  return { configured: true, data: mapBirthRow(data), error: null };
}

export async function deleteBirthProfile(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult(false);
  if (!userId) return { configured: true, data: false, error: 'Not authenticated.' };

  const { error } = await supabase
    .from('birth_profiles')
    .delete()
    .eq('user_id', userId);

  if (error) {
    return {
      configured: true,
      data: false,
      error: formatDbError(error, 'Could not delete your saved birth profile.'),
    };
  }

  return { configured: true, data: true, error: null };
}

/* ---------- Saved Horoscopes ---------- */

function mapHoroscopeRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    signId: row.sign_id,
    signName: row.sign_name,
    horoscopeText: row.horoscope_text,
    readingDate: row.reading_date,
    source: row.source || 'The Cosmic Daily',
    luckyNumbers: Array.isArray(row.lucky_numbers) ? row.lucky_numbers : null,
    luckyColor: row.lucky_color || null,
    createdAt: row.created_at,
  };
}

export async function fetchSavedHoroscopes(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult([]);
  if (!userId) return { configured: true, data: [], error: 'Not authenticated.' };

  const { data, error } = await supabase
    .from('saved_horoscopes')
    .select(
      'id, user_id, sign_id, sign_name, horoscope_text, reading_date, source, lucky_numbers, lucky_color, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return {
      configured: true,
      data: [],
      error: formatDbError(error, 'Could not load saved horoscopes.'),
    };
  }

  return { configured: true, data: (data || []).map(mapHoroscopeRow), error: null };
}

export async function saveHoroscopeReading({
  userId,
  signData,
  readingDate,
  source = 'The Cosmic Daily',
}) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };
  if (!signData?.reading?.horoscope || !readingDate) {
    return {
      configured: true,
      data: null,
      error: 'A loaded daily horoscope reading is required to save.',
    };
  }

  const { data, error } = await supabase
    .from('saved_horoscopes')
    .insert({
      user_id: userId,
      sign_id: signData.id,
      sign_name: signData.name,
      horoscope_text: signData.reading.horoscope,
      reading_date: readingDate,
      source,
      lucky_numbers: signData.reading.luckyNumbers ?? null,
      lucky_color: signData.reading.luckyColor ?? null,
    })
    .select(
      'id, user_id, sign_id, sign_name, horoscope_text, reading_date, source, lucky_numbers, lucky_color, created_at'
    )
    .single();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not save this horoscope reading.'),
    };
  }

  return { configured: true, data: mapHoroscopeRow(data), error: null };
}

export async function deleteSavedHoroscope({ userId, id }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(false);
  if (!userId || !id) return { configured: true, data: false, error: 'Invalid reading ID.' };

  const { error } = await supabase
    .from('saved_horoscopes')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (error) {
    return {
      configured: true,
      data: false,
      error: formatDbError(error, 'Could not delete saved horoscope.'),
    };
  }

  return { configured: true, data: true, error: null };
}

/* ---------- Tarot History ---------- */

function mapTarotRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    cardId: row.card_id,
    cardName: row.card_name,
    arcana: row.arcana,
    suit: row.suit,
    orientation: row.orientation || 'upright',
    interpretation: row.interpretation,
    reflection: row.reflection || '',
    affirmation: row.affirmation || '',
    drawDate: row.draw_date,
    createdAt: row.created_at,
  };
}

export async function fetchTarotHistory(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult([]);
  if (!userId) return { configured: true, data: [], error: 'Not authenticated.' };

  const { data, error } = await supabase
    .from('tarot_history')
    .select(
      'id, user_id, card_id, card_name, arcana, suit, orientation, interpretation, reflection, affirmation, draw_date, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return {
      configured: true,
      data: [],
      error: formatDbError(error, 'Could not load tarot history.'),
    };
  }

  return { configured: true, data: (data || []).map(mapTarotRow), error: null };
}

export async function saveTarotReading({
  userId,
  card,
  drawDate,
  orientation = 'upright',
}) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };
  if (!card?.id || !drawDate) {
    return { configured: true, data: null, error: 'Missing tarot card information.' };
  }

  const { data, error } = await supabase
    .from('tarot_history')
    .insert({
      user_id: userId,
      card_id: card.id,
      card_name: card.name,
      arcana: card.arcana || 'major',
      suit: card.suit || 'major',
      orientation,
      interpretation: card.uprightMeaning,
      reflection: card.reflection || '',
      affirmation: card.affirmation || '',
      draw_date: drawDate,
    })
    .select(
      'id, user_id, card_id, card_name, arcana, suit, orientation, interpretation, reflection, affirmation, draw_date, created_at'
    )
    .single();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not save this tarot reading.'),
    };
  }

  return { configured: true, data: mapTarotRow(data), error: null };
}

export async function deleteTarotReading({ userId, id }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(false);
  if (!userId || !id) return { configured: true, data: false, error: 'Invalid tarot reading ID.' };

  const { error } = await supabase
    .from('tarot_history')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (error) {
    return {
      configured: true,
      data: false,
      error: formatDbError(error, 'Could not delete tarot reading.'),
    };
  }

  return { configured: true, data: true, error: null };
}

/* ---------- Compatibility Reports ---------- */

function mapCompatibilityRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    firstSignId: row.first_sign_id,
    firstSignName: row.first_sign_name,
    secondSignId: row.second_sign_id,
    secondSignName: row.second_sign_name,
    overallScore: Number(row.overall_score),
    loveScore: row.love_score == null ? null : Number(row.love_score),
    friendshipScore: row.friendship_score == null ? null : Number(row.friendship_score),
    communicationScore:
      row.communication_score == null ? null : Number(row.communication_score),
    scoreLabel: row.score_label || '',
    summary: row.summary || '',
    reportDetails: row.report_details || {},
    createdAt: row.created_at,
  };
}

export async function fetchCompatibilityReports(userId) {
  if (!isPersistenceConfigured()) return notConfiguredResult([]);
  if (!userId) return { configured: true, data: [], error: 'Not authenticated.' };

  const { data, error } = await supabase
    .from('compatibility_reports')
    .select(
      'id, user_id, first_sign_id, first_sign_name, second_sign_id, second_sign_name, overall_score, love_score, friendship_score, communication_score, score_label, summary, report_details, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return {
      configured: true,
      data: [],
      error: formatDbError(error, 'Could not load compatibility reports.'),
    };
  }

  return {
    configured: true,
    data: (data || []).map(mapCompatibilityRow),
    error: null,
  };
}

export async function saveCompatibilityReport({ userId, result }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(null);
  if (!userId) return { configured: true, data: null, error: 'Not authenticated.' };
  if (!result?.signs?.[0] || !result?.signs?.[1] || !result?.scores) {
    return {
      configured: true,
      data: null,
      error: 'A calculated compatibility report is required to save.',
    };
  }

  const { data, error } = await supabase
    .from('compatibility_reports')
    .insert({
      user_id: userId,
      first_sign_id: result.signs[0].id,
      first_sign_name: result.signs[0].name,
      second_sign_id: result.signs[1].id,
      second_sign_name: result.signs[1].name,
      overall_score: result.scores.overall,
      love_score: result.scores.love,
      friendship_score: result.scores.friendship,
      communication_score: result.scores.communication,
      score_label: result.scoreLabel || '',
      summary: result.summary || '',
      report_details: {
        aspect: result.aspect,
        modalityNote: result.modalityNote,
        strengths: result.strengths,
        challenges: result.challenges,
        advice: result.advice,
      },
    })
    .select(
      'id, user_id, first_sign_id, first_sign_name, second_sign_id, second_sign_name, overall_score, love_score, friendship_score, communication_score, score_label, summary, report_details, created_at'
    )
    .single();

  if (error) {
    return {
      configured: true,
      data: null,
      error: formatDbError(error, 'Could not save this compatibility report.'),
    };
  }

  return { configured: true, data: mapCompatibilityRow(data), error: null };
}

export async function deleteCompatibilityReport({ userId, id }) {
  if (!isPersistenceConfigured()) return notConfiguredResult(false);
  if (!userId || !id) return { configured: true, data: false, error: 'Invalid report ID.' };

  const { error } = await supabase
    .from('compatibility_reports')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (error) {
    return {
      configured: true,
      data: false,
      error: formatDbError(error, 'Could not delete compatibility report.'),
    };
  }

  return { configured: true, data: true, error: null };
}
