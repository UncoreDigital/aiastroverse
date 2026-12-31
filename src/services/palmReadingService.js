import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import { NOT_CONFIGURED_MESSAGE } from './cosmicDataService.js';

export const PALM_IMAGES_BUCKET = 'palm-images';

function isConfigured() {
  return Boolean(isSupabaseConfigured && supabase);
}

function buildSafeImagePath(userId, mimeType = 'image/jpeg') {
  const ext =
    mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${userId}/${uniqueId}.${ext}`;
}

function mapPalmReadingRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    selectedHand: row.selected_hand,
    detectedFeatures: row.detected_features || {},
    interpretation: row.interpretation || {},
    detectionMetadata: row.detection_metadata || {},
    imageStoragePath: row.image_storage_path || null,
    createdAt: row.created_at,
  };
}

export async function fetchPalmReadings(userId) {
  if (!isConfigured()) {
    return { configured: false, data: [], error: NOT_CONFIGURED_MESSAGE };
  }
  if (!userId) {
    return { configured: true, data: [], error: 'Not authenticated.' };
  }

  const { data, error } = await supabase
    .from('palm_readings')
    .select(
      'id, user_id, selected_hand, detected_features, interpretation, detection_metadata, image_storage_path, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    return {
      configured: true,
      data: [],
      error: error.message || 'Could not load saved palm readings.',
    };
  }

  return {
    configured: true,
    data: (data || []).map(mapPalmReadingRow),
    error: null,
  };
}

/**
 * Generates a short-lived private signed URL for a user's own palm photograph.
 * Never uses public URLs.
 */
export async function createPrivatePalmImageUrl(storagePath, expiresInSeconds = 300) {
  if (!isConfigured()) {
    return { configured: false, url: null, error: NOT_CONFIGURED_MESSAGE };
  }
  if (!storagePath) {
    return { configured: true, url: null, error: 'No image path provided.' };
  }

  const { data, error } = await supabase.storage
    .from(PALM_IMAGES_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error) {
    return {
      configured: true,
      url: null,
      error: error.message || 'Could not create private image link.',
    };
  }

  return { configured: true, url: data?.signedUrl || null, error: null };
}

/**
 * Saves a palm reading with explicit separate consents:
 * - `saveReadingConsent` must be true to store reading metadata/interpretations.
 * - `savePhotoConsent` must ALSO be true (with `imageBlob`) to upload the photo
 *   into the private user-scoped `palm-images` bucket.
 */
export async function savePalmReading({
  userId,
  analysis,
  imageBlob = null,
  saveReadingConsent = false,
  savePhotoConsent = false,
}) {
  if (!saveReadingConsent) {
    return {
      configured: isConfigured(),
      data: null,
      error: 'Explicit consent is required to save your palm reading.',
    };
  }

  if (!isConfigured()) {
    return { configured: false, data: null, error: NOT_CONFIGURED_MESSAGE };
  }

  if (!userId || !analysis?.success) {
    return {
      configured: true,
      data: null,
      error: 'A completed palm reading analysis is required before saving.',
    };
  }

  let uploadedPath = null;

  if (savePhotoConsent && imageBlob) {
    const contentType = imageBlob.type || 'image/jpeg';
    const path = buildSafeImagePath(userId, contentType);

    const { error: uploadError } = await supabase.storage
      .from(PALM_IMAGES_BUCKET)
      .upload(path, imageBlob, {
        contentType,
        upsert: false,
      });

    if (uploadError) {
      return {
        configured: true,
        data: null,
        error: uploadError.message || 'Could not upload palm photograph to private storage.',
      };
    }

    uploadedPath = path;
  }

  const detectedFeatures = {
    handShape: analysis.handShape,
    lines: (analysis.lineExtraction?.lines || []).map((l) => ({
      id: l.id,
      name: l.name,
      status: l.status,
      confidenceLabel: l.confidenceLabel,
      metrics: l.metrics,
      reasonIfMissing: l.reasonIfMissing,
    })),
    mountNames: (analysis.mounts || []).map((m) => m.name),
  };

  const rawHand = String(
    analysis.handIdentity?.confirmedHand ||
      analysis.confirmedHand ||
      analysis.selectedHand ||
      analysis.handIdentity?.detectedHand ||
      'unknown'
  )
    .trim()
    .toLowerCase();
  const safeSelectedHand =
    rawHand === 'left' || rawHand === 'right' ? rawHand : 'unknown';

  const { data, error } = await supabase
    .from('palm_readings')
    .insert({
      user_id: userId,
      selected_hand: safeSelectedHand,
      detected_features: detectedFeatures,
      interpretation: analysis.interpretation,
      detection_metadata: {
        ...analysis.metadata,
        qualitySummary: {
          lightingStatus: analysis.qualityReport?.lightingStatus,
          sharpnessStatus: analysis.qualityReport?.sharpnessStatus,
        },
        detectionScore: analysis.detection?.detectionScore ?? 0,
        anatomicalHand: analysis.detection?.anatomicalHand ?? null,
        detectedHand: analysis.handIdentity?.detectedHand ?? analysis.detection?.detectedHand ?? null,
        confirmedHand: analysis.handIdentity?.confirmedHand ?? analysis.confirmedHand ?? analysis.selectedHand ?? null,
        dominantHand: analysis.handIdentity?.dominantHand ?? analysis.dominantHand ?? 'unknown',
        rawDetectedLabel: analysis.handIdentity?.rawDetectedLabel ?? analysis.detection?.rawDetectedLabel ?? null,
        manualCorrectionApplied: Boolean(
          analysis.handIdentity?.manualCorrectionApplied ?? analysis.detection?.manualCorrectionApplied
        ),
        mismatchDetected: Boolean(
          analysis.handIdentity?.mismatchDetected ?? analysis.detection?.mismatchDetected
        ),
        verificationStatus:
          analysis.handIdentity?.verificationStatus ?? analysis.detection?.verificationStatus ?? null,
        pixelsMirrored: Boolean(
          analysis.handIdentity?.pixelsMirrored ?? analysis.detection?.pixelsMirrored
        ),
        exifOrientation:
          analysis.handIdentity?.exifOrientation ?? analysis.detection?.exifOrientation ?? null,
        uncertaintyNote:
          analysis.handIdentity?.uncertaintyNote ?? analysis.detection?.uncertaintyNote ?? null,
      },
      image_storage_path: uploadedPath,
    })
    .select(
      'id, user_id, selected_hand, detected_features, interpretation, detection_metadata, image_storage_path, created_at'
    )
    .single();

  if (error) {
    // Clean up orphaned private photo if DB insert fails.
    if (uploadedPath) {
      await supabase.storage.from(PALM_IMAGES_BUCKET).remove([uploadedPath]);
    }
    return {
      configured: true,
      data: null,
      error: error.message || 'Could not save your palm reading.',
    };
  }

  return {
    configured: true,
    data: mapPalmReadingRow(data),
    error: null,
  };
}

/**
 * Deletes a saved palm reading AND coordinates safe private-photo cleanup.
 *
 * Deletes the private image BEFORE removing the database row when an image path
 * exists so a storage outage never silently strands an orphaned photograph with
 * no metadata reference. If storage deletion fails, returns an explicit error
 * so the user can retry safely without falsely reporting complete deletion.
 */
export async function deletePalmReading({ userId, id, imageStoragePath = null }) {
  if (!isConfigured()) {
    return { configured: false, data: false, error: NOT_CONFIGURED_MESSAGE };
  }
  if (!userId || !id) {
    return { configured: true, data: false, error: 'Invalid palm reading ID.' };
  }

  if (imageStoragePath) {
    if (!imageStoragePath.startsWith(`${userId}/`)) {
      return {
        configured: true,
        data: false,
        error: 'Cannot delete a photograph outside your user storage folder.',
      };
    }

    const { error: storageError } = await supabase.storage
      .from(PALM_IMAGES_BUCKET)
      .remove([imageStoragePath]);

    if (storageError) {
      return {
        configured: true,
        data: false,
        error:
          'Could not delete the saved palm photograph from private storage. Your reading was kept so you can retry safely.',
      };
    }
  }

  const { error: dbError } = await supabase
    .from('palm_readings')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (dbError) {
    return {
      configured: true,
      data: false,
      error: imageStoragePath
        ? 'The saved photograph was removed, but the reading record could not be deleted. Please retry.'
        : dbError.message || 'Could not delete palm reading.',
    };
  }

  return {
    configured: true,
    data: true,
    error: null,
    warning: null,
  };
}
