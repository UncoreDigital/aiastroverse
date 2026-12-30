import { formatApiReadingDate } from './dateUtils.js';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1920;

const ELEMENT_ACCENTS = {
  Fire: '#d9956e',
  Earth: '#a8b88a',
  Air: '#b7a9e6',
  Water: '#7eb2cf',
};

/**
 * Generates deterministic pseudo-random star coordinates for consistent share cards.
 */
function seededStarPositions(count, width, height, seed = 42) {
  const stars = [];
  let s = seed >>> 0;
  const next = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0xffffffff;
  };

  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: next() * width,
      y: next() * height,
      r: 0.9 + next() * 2.1,
      a: 0.25 + next() * 0.6,
      gold: i % 5 === 0,
      lavender: i % 7 === 0,
    });
  }
  return stars;
}

/**
 * Breaks a string into wrapped lines fitting within maxWidth for the current canvas font.
 */
export function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Builds the plain-text share caption from real API horoscope data.
 */
export function buildShareText(signData, apiDate) {
  if (!signData?.reading?.horoscope) {
    throw new Error('Cannot create a share card without a loaded horoscope reading.');
  }
  const formattedDate = apiDate ? formatApiReadingDate(apiDate) : '';
  const parts = [
    `${signData.name} ${signData.symbol} — Daily Horoscope`,
    formattedDate ? `Date: ${formattedDate}` : '',
    '',
    signData.reading.horoscope,
  ];

  if (signData.reading.luckyNumbers?.length) {
    parts.push('', `Lucky numbers: ${signData.reading.luckyNumbers.join(', ')}`);
  }
  if (signData.reading.luckyColor?.name) {
    parts.push(`Lucky colour: ${signData.reading.luckyColor.name}`);
  }
  parts.push('', 'The Cosmic Daily · https://the-cosmic-daily.vercel.app/');
  return parts.filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n');
}

/**
 * Renders a portrait 1080×1920 social-media horoscope card (Instagram Stories / WhatsApp)
 * onto the provided canvas element using real daily horoscope data.
 */
export function renderHoroscopeCardCanvas({ signData, apiDate, canvas }) {
  if (!signData?.reading?.horoscope) {
    throw new Error('A loaded daily horoscope reading is required to generate a share card.');
  }
  if (!apiDate) {
    throw new Error('A valid reading date is required to generate a share card.');
  }

  const target = canvas ?? document.createElement('canvas');
  target.width = SHARE_CARD_WIDTH;
  target.height = SHARE_CARD_HEIGHT;

  const ctx = target.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D rendering is not available in this browser.');
  }

  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;
  const accent = ELEMENT_ACCENTS[signData.element] || '#dfc07a';
  const formattedDate = formatApiReadingDate(apiDate);

  // Midnight navy layered gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#090e20');
  bgGrad.addColorStop(0.5, '#0d142c');
  bgGrad.addColorStop(1, '#070b18');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft celestial halos
  const topHalo = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 520);
  topHalo.addColorStop(0, 'rgba(183, 169, 230, 0.22)');
  topHalo.addColorStop(1, 'rgba(183, 169, 230, 0)');
  ctx.fillStyle = topHalo;
  ctx.fillRect(0, 0, W, 900);

  const goldHalo = ctx.createRadialGradient(W * 0.78, 1280, 20, W * 0.78, 1280, 480);
  goldHalo.addColorStop(0, 'rgba(223, 192, 122, 0.14)');
  goldHalo.addColorStop(1, 'rgba(223, 192, 122, 0)');
  ctx.fillStyle = goldHalo;
  ctx.fillRect(0, 700, W, 1100);

  // Deterministic subtle starfield
  const stars = seededStarPositions(90, W, H, signData.name.charCodeAt(0) * 131);
  for (const star of stars) {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    if (star.gold) ctx.fillStyle = `rgba(240, 223, 168, ${star.a})`;
    else if (star.lavender) ctx.fillStyle = `rgba(183, 169, 230, ${star.a})`;
    else ctx.fillStyle = `rgba(245, 242, 235, ${star.a})`;
    ctx.fill();
  }

  // Ornate double gold frame
  ctx.strokeStyle = 'rgba(223, 192, 122, 0.42)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 36);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(183, 169, 230, 0.22)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 76, 76, W - 152, H - 152, 28);
  ctx.stroke();

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#dfc07a';
  ctx.font = '600 28px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('✦  THE COSMIC DAILY  ✦', W / 2, 178);

  ctx.fillStyle = '#b7a9e6';
  ctx.font = '500 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(formattedDate.toUpperCase(), W / 2, 238);

  // Medallion + Zodiac symbol
  const medY = 420;
  ctx.beginPath();
  ctx.arc(W / 2, medY, 108, 0, Math.PI * 2);
  const medGrad = ctx.createRadialGradient(W / 2, medY - 30, 10, W / 2, medY, 108);
  medGrad.addColorStop(0, 'rgba(223, 192, 122, 0.24)');
  medGrad.addColorStop(1, 'rgba(14, 21, 44, 0.68)');
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(223, 192, 122, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#f0dfa8';
  ctx.font = '400 108px "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols", Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(signData.symbol, W / 2, medY + 4);
  ctx.textBaseline = 'alphabetic';

  // Sign Name & Date Range
  ctx.fillStyle = '#f5f2eb';
  ctx.font = '600 96px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(signData.name, W / 2, 622);

  ctx.fillStyle = accent;
  ctx.font = '600 26px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(
    `${signData.dateRange}   •   ${signData.element.toUpperCase()}`,
    W / 2,
    678
  );

  // Decorative hairline
  const divGrad = ctx.createLinearGradient(220, 732, W - 220, 732);
  divGrad.addColorStop(0, 'rgba(223, 192, 122, 0)');
  divGrad.addColorStop(0.5, 'rgba(223, 192, 122, 0.7)');
  divGrad.addColorStop(1, 'rgba(223, 192, 122, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 732);
  ctx.lineTo(W - 220, 732);
  ctx.stroke();

  // Horoscope reading panel with dynamic text sizing so text never clips
  const textBoxX = 128;
  const textBoxW = W - 256;
  const textTop = 805;
  const textBottom = signData.reading.luckyNumbers || signData.reading.luckyColor ? 1465 : 1620;
  const availableH = textBottom - textTop;

  let fontSize = 42;
  let lineHeight = 66;
  let lines = [];

  while (fontSize >= 26) {
    ctx.font = `400 ${fontSize}px "Plus Jakarta Sans", "Segoe UI", sans-serif`;
    lines = wrapTextLines(ctx, signData.reading.horoscope, textBoxW);
    lineHeight = Math.round(fontSize * 1.56);
    if (lines.length * lineHeight <= availableH) break;
    fontSize -= 2;
  }

  const totalTextH = lines.length * lineHeight;
  let y = textTop + (availableH - totalTextH) / 2 + fontSize;

  ctx.fillStyle = '#e7eaf5';
  ctx.textAlign = 'center';
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += lineHeight;
  }

  // Optional lucky metadata returned by API
  const hasLuckyNumbers = Boolean(signData.reading.luckyNumbers?.length);
  const hasLuckyColor = Boolean(signData.reading.luckyColor?.name);

  if (hasLuckyNumbers || hasLuckyColor) {
    drawRoundedRect(ctx, 130, 1510, W - 260, 140, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(223, 192, 122, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cols = hasLuckyNumbers && hasLuckyColor ? 2 : 1;
    const colPositions = cols === 2 ? [W * 0.34, W * 0.66] : [W / 2];
    let colIdx = 0;

    if (hasLuckyNumbers) {
      const cx = colPositions[colIdx];
      colIdx += 1;
      ctx.fillStyle = '#98a0bc';
      ctx.font = '600 21px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.fillText('LUCKY NUMBERS', cx, 1562);
      ctx.fillStyle = '#f0dfa8';
      ctx.font = '600 34px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.fillText(signData.reading.luckyNumbers.join('  ·  '), cx, 1612);
    }

    if (hasLuckyColor) {
      const cx = colPositions[colIdx];
      ctx.fillStyle = '#98a0bc';
      ctx.font = '600 21px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      ctx.fillText('LUCKY COLOUR', cx, 1562);

      const labelText = signData.reading.luckyColor.name;
      ctx.font = '600 34px "Plus Jakarta Sans", "Segoe UI", sans-serif';
      const labelWidth = ctx.measureText(labelText).width;
      if (signData.reading.luckyColor.hex) {
        const swatchX = cx - labelWidth / 2 - 26;
        ctx.beginPath();
        ctx.arc(swatchX, 1600, 13, 0, Math.PI * 2);
        ctx.fillStyle = signData.reading.luckyColor.hex;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#f5f2eb';
        ctx.fillText(labelText, cx + 10, 1612);
      } else {
        ctx.fillStyle = '#f5f2eb';
        ctx.fillText(labelText, cx, 1612);
      }
    }
  }

  // Footer branding & attribution
  ctx.fillStyle = '#c8cde0';
  ctx.font = '500 24px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('the-cosmic-daily.vercel.app', W / 2, 1748);

  ctx.fillStyle = '#98a0bc';
  ctx.font = '400 21px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText('Original Daily Reading · The Cosmic Daily', W / 2, 1794);

  return target;
}

/**
 * Exports a rendered canvas to a PNG Blob.
 */
export function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export the horoscope card image.'));
    }, 'image/png');
  });
}

/**
 * Triggers a PNG file download in the browser.
 */
export function downloadBlobAsPng(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Attempts Web Share API with PNG image, falls back to text share, then reports
 * whether the caller should trigger a download/copy fallback.
 */
export async function shareHoroscopeCard({
  blob,
  fileName,
  title,
  text,
  navigatorObj = globalThis.navigator,
}) {
  if (!navigatorObj || typeof navigatorObj.share !== 'function') {
    return { method: 'unsupported' };
  }

  if (blob && typeof File === 'function') {
    const file = new File([blob], fileName, { type: 'image/png' });
    const canShareWithFiles =
      typeof navigatorObj.canShare === 'function' &&
      navigatorObj.canShare({ files: [file] });

    if (canShareWithFiles) {
      await navigatorObj.share({ files: [file], title, text });
      return { method: 'file' };
    }
  }

  await navigatorObj.share({ title, text });
  return { method: 'text' };
}

/**
 * Copies plain-text horoscope summary to clipboard when available.
 */
export async function copyHoroscopeText(text, navigatorObj = globalThis.navigator) {
  if (!navigatorObj?.clipboard?.writeText) {
    return false;
  }
  await navigatorObj.clipboard.writeText(text);
  return true;
}
