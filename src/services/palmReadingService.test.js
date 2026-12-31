import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  configured: true,
  upload: vi.fn(),
  remove: vi.fn(),
  createSignedUrl: vi.fn(),
  insertResult: { data: null, error: null },
  lastInsertPayload: null,
  deleteResult: { error: null },
}));

vi.mock('../lib/supabase.js', () => ({
  get isSupabaseConfigured() {
    return state.configured;
  },
  get supabase() {
    if (!state.configured) return null;
    return {
      storage: {
        from: () => ({
          upload: state.upload,
          remove: state.remove,
          createSignedUrl: state.createSignedUrl,
        }),
      },
      from: () => {
        const b = {
          insert: (payload) => {
            state.lastInsertPayload = payload;
            return b;
          },
          select: () => b,
          delete: () => b,
          eq: () => b,
          order: async () => ({ data: [], error: null }),
          single: async () => state.insertResult,
          then: (res, rej) => Promise.resolve(state.deleteResult).then(res, rej),
        };
        return b;
      },
    };
  },
}));

import {
  createPrivatePalmImageUrl,
  deletePalmReading,
  savePalmReading,
} from './palmReadingService.js';

const mockAnalysis = {
  success: true,
  selectedHand: 'right',
  handShape: { shapeId: 'earth' },
  lineExtraction: { lines: [] },
  mounts: [],
  interpretation: { overallSummary: 'Reflective summary.' },
  metadata: { lineMethod: 'experimental-classical-ridge-v1' },
  qualityReport: { lightingStatus: 'good', sharpnessStatus: 'good' },
  detection: { detectionScore: 0.9, anatomicalHand: 'right' },
};

describe('palmReadingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.configured = true;
    state.upload.mockResolvedValue({ error: null });
    state.remove.mockResolvedValue({ error: null });
    state.createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'https://private.example/signed?exp=300' },
      error: null,
    });
    state.insertResult = {
      data: {
        id: 'palm-1',
        user_id: 'user-1',
        selected_hand: 'right',
        detected_features: {},
        interpretation: {},
        detection_metadata: {},
        image_storage_path: 'user-1/test.jpg',
        created_at: '2026-12-29T10:00:00Z',
      },
      error: null,
    };
    state.deleteResult = { error: null };
  });

  it('refuses to save without explicit reading consent', async () => {
    const res = await savePalmReading({
      userId: 'user-1',
      analysis: mockAnalysis,
      saveReadingConsent: false,
      savePhotoConsent: false,
    });
    expect(res.error).toMatch(/consent is required/i);
    expect(state.upload).not.toHaveBeenCalled();
  });

  it('handles unconfigured Supabase gracefully without localStorage fallback', async () => {
    state.configured = false;
    const res = await savePalmReading({
      userId: 'user-1',
      analysis: mockAnalysis,
      saveReadingConsent: true,
      savePhotoConsent: true,
      imageBlob: new Blob(['img'], { type: 'image/jpeg' }),
    });
    expect(res.configured).toBe(false);
    expect(res.data).toBeNull();
  });

  it('uploads photo ONLY when separate savePhotoConsent is true', async () => {
    await savePalmReading({
      userId: 'user-1',
      analysis: mockAnalysis,
      imageBlob: new Blob(['img'], { type: 'image/jpeg' }),
      saveReadingConsent: true,
      savePhotoConsent: false,
    });
    expect(state.upload).not.toHaveBeenCalled();

    await savePalmReading({
      userId: 'user-1',
      analysis: mockAnalysis,
      imageBlob: new Blob(['img'], { type: 'image/jpeg' }),
      saveReadingConsent: true,
      savePhotoConsent: true,
    });
    expect(state.upload).toHaveBeenCalledTimes(1);
    expect(state.upload.mock.calls[0][0].startsWith('user-1/')).toBe(true);
  });

  it('cleans up uploaded private photo when database insert fails', async () => {
    state.insertResult = { data: null, error: { message: 'DB insert failed' } };

    const res = await savePalmReading({
      userId: 'user-1',
      analysis: mockAnalysis,
      imageBlob: new Blob(['img'], { type: 'image/jpeg' }),
      saveReadingConsent: true,
      savePhotoConsent: true,
    });
    expect(res.error).toMatch(/DB insert failed/i);
    expect(state.remove).toHaveBeenCalledTimes(1);
  });

  it('creates short-lived private signed URLs and deletes reading + image safely', async () => {
    const signed = await createPrivatePalmImageUrl('user-1/abc.jpg', 300);
    expect(signed.url).toContain('signed');
    expect(state.createSignedUrl).toHaveBeenCalledWith('user-1/abc.jpg', 300);

    const del = await deletePalmReading({
      userId: 'user-1',
      id: 'palm-1',
      imageStoragePath: 'user-1/abc.jpg',
    });
    expect(del.data).toBe(true);
    expect(state.remove).toHaveBeenCalledWith(['user-1/abc.jpg']);
  });

  it('preserves unknown hand identity instead of coercing to left or right', async () => {
    state.lastInsertPayload = null;
    state.insertResult = {
      data: {
        ...state.insertResult.data,
        selected_hand: 'unknown',
        image_storage_path: null,
      },
      error: null,
    };

    const res = await savePalmReading({
      userId: 'user-1',
      analysis: {
        ...mockAnalysis,
        selectedHand: 'unknown',
        confirmedHand: null,
        handIdentity: { detectedHand: 'unknown', confirmedHand: null, dominantHand: 'unknown' },
      },
      saveReadingConsent: true,
      savePhotoConsent: false,
    });

    expect(state.lastInsertPayload.selected_hand).toBe('unknown');
    expect(res.data.selectedHand).toBe('unknown');
  });

  it('aborts DB delete when private photo storage deletion fails (prevents orphaned photos)', async () => {
    state.remove.mockResolvedValueOnce({ error: { message: 'Storage unavailable' } });

    const del = await deletePalmReading({
      userId: 'user-1',
      id: 'palm-1',
      imageStoragePath: 'user-1/abc.jpg',
    });

    expect(del.data).toBe(false);
    expect(del.error).toMatch(/could not delete the saved palm photograph/i);
  });
});
