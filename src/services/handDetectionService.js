/**
 * Lazy-loaded MediaPipe Tasks Vision Hand Landmarker service (Apache-2.0).
 *
 * Important privacy note:
 * Only the static open-source WASM runtime and Google's official hand_landmarker.task
 * model file are downloaded. User palm photographs are ALWAYS processed locally in
 * the browser and are never transmitted to any server.
 *
 * Important scope & handedness note (verified against @mediapipe/tasks-vision@1.5.0):
 * - MediaPipe detects the 21 3D hand skeleton landmarks and handedness ONLY.
 * - It does NOT detect interior palm lines (heart, head, life, fate, sun lines).
 * - `numHands: 2` is enabled so two-hand frames are detected and flagged instead
 *   of silently discarding the second hand.
 * - Reads `result.handedness` (current API), falling back to deprecated
 *   `result.handednesses` only if absent.
 */

const MEDIAPIPE_WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const HAND_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

let landmarkerInstance = null;
let loadPromise = null;

export async function getHandLandmarker() {
  if (landmarkerInstance) return landmarkerInstance;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const vision = await import('@mediapipe/tasks-vision');
    const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_CDN);

    const baseOptions = {
      runningMode: 'IMAGE',
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    };

    try {
      landmarkerInstance = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        ...baseOptions,
      });
    } catch {
      // Fall back cleanly to CPU delegate if WebGL/GPU delegate is unavailable.
      landmarkerInstance = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: 'CPU',
        },
        ...baseOptions,
      });
    }

    return landmarkerInstance;
  })();

  try {
    return await loadPromise;
  } catch {
    loadPromise = null;
    throw new Error(
      'Unable to load the hand-detection model in this browser. Check your internet connection and try again.'
    );
  }
}

/**
 * Runs single-frame hand detection on an HTMLImageElement, HTMLCanvasElement, or ImageBitmap.
 * Returns normalized multi-hand metadata (`handCount`, `landmarks`, `detectedLabel`, `detectionScore`).
 */
export async function detectHandInImage(sourceElement) {
  const landmarker = await getHandLandmarker();
  const result = landmarker.detect(sourceElement);

  const allLandmarks = Array.isArray(result?.landmarks) ? result.landmarks : [];
  // Prefer `result.handedness` (current API in @mediapipe/tasks-vision@1.5.0).
  const allHandedness = Array.isArray(result?.handedness)
    ? result.handedness
    : Array.isArray(result?.handednesses)
    ? result.handednesses
    : [];

  const validHands = allLandmarks
    .map((lm, idx) => {
      const cat = allHandedness[idx]?.[0] || null;
      return {
        landmarks: lm,
        detectedLabel: cat?.categoryName || cat?.displayName || null,
        detectionScore:
          typeof cat?.score === 'number'
            ? Math.round(cat.score * 1000) / 1000
            : 0,
      };
    })
    .filter((hand) => Array.isArray(hand.landmarks) && hand.landmarks.length >= 21);

  if (validHands.length === 0) {
    return {
      detected: false,
      handCount: 0,
      landmarks: null,
      detectedLabel: null,
      detectionScore: 0,
      hands: [],
    };
  }

  const primary = validHands[0];
  return {
    detected: true,
    handCount: validHands.length,
    landmarks: primary.landmarks,
    detectedLabel: primary.detectedLabel,
    detectionScore: primary.detectionScore,
    hands: validHands,
  };
}

/**
 * Releases MediaPipe WASM/GPU resources when leaving the palm reading feature.
 */
export function disposeHandLandmarker() {
  if (landmarkerInstance) {
    try {
      landmarkerInstance.close();
    } catch {
      // Ignore cleanup errors on already-closed instances.
    }
    landmarkerInstance = null;
  }
  loadPromise = null;
}
