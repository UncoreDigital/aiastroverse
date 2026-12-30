import { describe, expect, it, vi } from 'vitest';
import {
  buildShareText,
  copyHoroscopeText,
  renderHoroscopeCardCanvas,
  SHARE_CARD_HEIGHT,
  SHARE_CARD_WIDTH,
  shareHoroscopeCard,
  wrapTextLines,
} from './shareCardGenerator.js';

const sampleSign = {
  id: 'aries',
  name: 'Aries',
  symbol: '♈︎',
  dateRange: 'Mar 21 – Apr 19',
  element: 'Fire',
  reading: {
    id: 'aries',
    horoscope: 'Today brings calm focus and steady momentum for thoughtful projects.',
    luckyNumbers: [7, 19, 34],
    luckyColor: { name: 'Gold', hex: '#DFC07A' },
  },
};

function createMockCanvas() {
  const filledTexts = [];
  const gradientMock = { addColorStop: vi.fn() };
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    arcTo: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    createLinearGradient: vi.fn(() => gradientMock),
    createRadialGradient: vi.fn(() => gradientMock),
    measureText: vi.fn((str) => ({ width: str.length * 16 })),
    fillText: vi.fn((str) => {
      filledTexts.push(str);
    }),
  };

  return {
    canvas: {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ctx),
    },
    ctx,
    filledTexts,
  };
}

describe('shareCardGenerator', () => {
  it('wraps long text cleanly inside the given width', () => {
    const mockCtx = { measureText: (str) => ({ width: str.length * 10 }) };
    const lines = wrapTextLines(
      mockCtx,
      'Stars encourage patience clarity and steady curiosity today',
      180
    );

    expect(lines.length).toBeGreaterThan(2);
    for (const line of lines) {
      expect(line.length * 10).toBeLessThanOrEqual(180);
    }
  });

  it('renders real horoscope content, sign name, date, and branding at 1080×1920', () => {
    const { canvas, filledTexts } = createMockCanvas();
    const result = renderHoroscopeCardCanvas({
      signData: sampleSign,
      apiDate: '2026-12-28',
      canvas,
    });

    expect(result.width).toBe(SHARE_CARD_WIDTH);
    expect(result.height).toBe(SHARE_CARD_HEIGHT);
    expect(filledTexts.join(' ')).toContain('Aries');
    expect(filledTexts.join(' ')).toContain('THE COSMIC DAILY');
    expect(filledTexts.join(' ')).toContain('28');
    expect(filledTexts.join(' ')).toContain('DECEMBER');
    expect(filledTexts.join(' ')).toContain('7  ·  19  ·  34');
    expect(filledTexts.join(' ')).toContain('Gold');
    expect(filledTexts.join(' ')).toContain('Original Daily Reading · The Cosmic Daily');
    expect(filledTexts.join(' ')).not.toMatch(/freehoroscopeapi/i);
  });

  it('refuses to generate a share card without real horoscope text or date', () => {
    const { canvas } = createMockCanvas();
    expect(() =>
      renderHoroscopeCardCanvas({
        signData: { ...sampleSign, reading: null },
        apiDate: '2026-12-28',
        canvas,
      })
    ).toThrow(/required/i);

    expect(() =>
      renderHoroscopeCardCanvas({
        signData: sampleSign,
        apiDate: '',
        canvas,
      })
    ).toThrow(/date/i);
  });

  it('builds accurate plain-text share caption from real reading', () => {
    const caption = buildShareText(sampleSign, '2026-12-28');
    expect(caption).toContain('Aries');
    expect(caption).toContain(sampleSign.reading.horoscope);
    expect(caption).toContain('7, 19, 34');
    expect(caption).toContain('Gold');
    expect(caption).toContain('The Cosmic Daily');
  });

  it('returns unsupported fallback when Web Share API is unavailable', async () => {
    const result = await shareHoroscopeCard({
      blob: new Blob(['png'], { type: 'image/png' }),
      fileName: 'aries.png',
      title: 'Aries Horoscope',
      text: 'Hello',
      navigatorObj: {},
    });

    expect(result.method).toBe('unsupported');
  });

  it('uses Web Share API with files when supported', async () => {
    const shareFn = vi.fn().mockResolvedValue(undefined);
    const nav = {
      share: shareFn,
      canShare: vi.fn(() => true),
    };

    const result = await shareHoroscopeCard({
      blob: new Blob(['png'], { type: 'image/png' }),
      fileName: 'aries-2026-12-28.png',
      title: 'Aries Horoscope',
      text: 'Sample',
      navigatorObj: nav,
    });

    expect(result.method).toBe('file');
    expect(shareFn).toHaveBeenCalledTimes(1);
    expect(shareFn.mock.calls[0][0].files).toHaveLength(1);
  });

  it('copies text cleanly when clipboard API is supported and returns false otherwise', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await copyHoroscopeText('hello', { clipboard: { writeText } })).toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(await copyHoroscopeText('hello', {})).toBe(false);
  });
});
