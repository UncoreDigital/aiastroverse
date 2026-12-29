/**
 * Local palm photograph validation and image-quality metrics (exposure + blur).
 * Never transmits image pixels off the device or logs image contents.
 */

export const ALLOWED_IMAGE_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_IMAGE_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please choose a palm photograph first.' };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photograph.',
    };
  }

  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return {
      valid: false,
      error: 'This image is larger than 10 MB. Please choose a smaller photograph.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty.',
    };
  }

  return { valid: true, error: null };
}

/**
 * Evaluates lighting, contrast, and sharpness (Laplacian variance) on raw RGBA
 * ImageData. Thresholds are tuned for typical phone palm photographs.
 */
export function assessImageQuality(imageData) {
  const { width, height, data } = imageData;
  if (!width || !height || !data || data.length < width * height * 4) {
    return {
      ok: false,
      lightingStatus: 'unknown',
      sharpnessStatus: 'unknown',
      meanLuminance: 0,
      contrastStd: 0,
      laplacianVariance: 0,
      issues: ['Could not read pixel data from this image.'],
    };
  }

  const totalPixels = width * height;
  const gray = new Float32Array(totalPixels);
  let sum = 0;
  let darkCount = 0;
  let brightCount = 0;

  for (let i = 0; i < totalPixels; i += 1) {
    const idx = i * 4;
    const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    gray[i] = lum;
    sum += lum;
    if (lum < 35) darkCount += 1;
    if (lum > 235) brightCount += 1;
  }

  const meanLuminance = sum / totalPixels;

  let varSum = 0;
  for (let i = 0; i < totalPixels; i += 1) {
    const diff = gray[i] - meanLuminance;
    varSum += diff * diff;
  }
  const contrastStd = Math.sqrt(varSum / totalPixels);

  // Laplacian variance on interior pixels (sharpness proxy; higher = crisper creases)
  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  const step = width > 480 ? 2 : 1;

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const c = gray[y * width + x];
      const lap =
        gray[(y - step) * width + x] +
        gray[(y + step) * width + x] +
        gray[y * width + (x - step)] +
        gray[y * width + (x + step)] -
        4 * c;
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount += 1;
    }
  }

  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const laplacianVariance =
    lapCount > 0 ? Math.max(0, lapSqSum / lapCount - lapMean * lapMean) : 0;

  const darkFraction = darkCount / totalPixels;
  const brightFraction = brightCount / totalPixels;

  const issues = [];
  let lightingStatus = 'good';
  if (meanLuminance < 62 || darkFraction > 0.55) {
    lightingStatus = 'too_dark';
    issues.push(
      'Lighting looks too dim. Move near soft, even daylight and avoid heavy shadows across your palm.'
    );
  } else if (meanLuminance > 218 || brightFraction > 0.45) {
    lightingStatus = 'too_bright';
    issues.push(
      'The image looks overexposed. Avoid direct flash glare against the palm surface.'
    );
  } else if (contrastStd < 22) {
    lightingStatus = 'low_contrast';
    issues.push(
      'Image contrast is very low, which makes palm creases harder to distinguish.'
    );
  }

  let sharpnessStatus = 'good';
  if (laplacianVariance < 42) {
    sharpnessStatus = 'blurry';
    issues.push(
      'The photograph appears blurry or out of focus. Hold your hand steady about 20–30 cm from the lens.'
    );
  } else if (laplacianVariance < 85) {
    sharpnessStatus = 'soft';
  }

  return {
    ok: lightingStatus === 'good' && sharpnessStatus !== 'blurry',
    lightingStatus,
    sharpnessStatus,
    meanLuminance: Math.round(meanLuminance * 10) / 10,
    contrastStd: Math.round(contrastStd * 10) / 10,
    laplacianVariance: Math.round(laplacianVariance * 10) / 10,
    darkFraction: Math.round(darkFraction * 1000) / 1000,
    brightFraction: Math.round(brightFraction * 1000) / 1000,
    issues,
  };
}
