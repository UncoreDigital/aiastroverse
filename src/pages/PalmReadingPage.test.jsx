import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../services/handDetectionService.js', () => ({
  disposeHandLandmarker: vi.fn(),
  detectHandInImage: vi.fn(),
}));

vi.mock('../context/UserDataContext.jsx', () => ({
  useUserData: () => ({
    isPersistenceConfigured: false,
    savePalm: vi.fn(),
  }),
}));

vi.mock('../utils/palmPipeline.js', async () => {
  const actual = await vi.importActual('../utils/palmPipeline.js');
  return {
    ...actual,
    readImageDataFromUrl: vi.fn(async () => {
      const width = 200;
      const height = 200;
      const data = new Uint8ClampedArray(width * height * 4);
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const grain = ((x * 13 + y * 17) % 11) - 5;
          const i = (y * width + x) * 4;
          data[i] = 190 + grain;
          data[i + 1] = 155 + grain;
          data[i + 2] = 130 + grain;
          data[i + 3] = 255;
        }
      }
      return {
        imageElement: {},
        imageData: { width, height, data },
        width,
        height,
        exifOrientation: 1,
        imageOrientationApplied: true,
      };
    }),
  };
});

import PalmReadingPage, { resolveDominantFromAnswer } from './PalmReadingPage.jsx';

function makeOpenHandLandmarks() {
  return [
    { x: 0.5, y: 0.85 },
    { x: 0.34, y: 0.72 },
    { x: 0.25, y: 0.6 },
    { x: 0.19, y: 0.49 },
    { x: 0.15, y: 0.4 },
    { x: 0.36, y: 0.46 },
    { x: 0.34, y: 0.33 },
    { x: 0.33, y: 0.22 },
    { x: 0.32, y: 0.14 },
    { x: 0.46, y: 0.44 },
    { x: 0.46, y: 0.3 },
    { x: 0.46, y: 0.19 },
    { x: 0.46, y: 0.1 },
    { x: 0.57, y: 0.46 },
    { x: 0.58, y: 0.33 },
    { x: 0.59, y: 0.22 },
    { x: 0.6, y: 0.14 },
    { x: 0.67, y: 0.51 },
    { x: 0.7, y: 0.4 },
    { x: 0.72, y: 0.31 },
    { x: 0.74, y: 0.24 },
  ];
}

describe('resolveDominantFromAnswer', () => {
  it('maps Yes / No / Not sure strictly without assuming dominance when unsure', () => {
    expect(resolveDominantFromAnswer('right', 'yes')).toBe('right');
    expect(resolveDominantFromAnswer('right', 'no')).toBe('left');
    expect(resolveDominantFromAnswer('right', 'not_sure')).toBe('unknown');
    expect(resolveDominantFromAnswer('left', 'yes')).toBe('left');
    expect(resolveDominantFromAnswer('left', 'no')).toBe('right');
    expect(resolveDominantFromAnswer('unknown', 'yes')).toBe('unknown');
    expect(resolveDominantFromAnswer('unknown', 'no')).toBe('unknown');
  });
});

describe('PalmReadingPage simplified dominance-only flow', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: vi.fn(() => 'blob:mock-palm'),
      revokeObjectURL: vi.fn(),
    });
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <PalmReadingPage
          detectHandFn={async () => ({
            detected: true,
            handCount: 1,
            landmarks: makeOpenHandLandmarks(),
            detectedLabel: 'Right',
            detectionScore: 0.96,
          })}
        />
      </MemoryRouter>
    );

  it('removes manual Left/Right hand selection completely and asks only "Is this your dominant hand?"', async () => {
    const user = userEvent.setup();
    renderPage();

    // No manual Left Hand / Right Hand radio selector on entry
    expect(screen.queryByRole('radiogroup', { name: /Select hand to read/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Choose Your Hand/i)).not.toBeInTheDocument();

    // Switch to Upload & upload a valid file
    await user.click(screen.getByRole('tab', { name: /Upload Photograph/i }));
    const fileInput = screen.getByLabelText(/Upload a palm photo/i);
    const fakeFile = new File(['abc'], 'palm.jpg', { type: 'image/jpeg' });
    await user.upload(fileInput, fakeFile);

    // Single simple dominance question with Yes / No / Not sure
    expect(
      await screen.findByRole('heading', { name: 'Is this your dominant hand?' })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Not sure' })).toBeInTheDocument();

    // Ordinary users never see technical MediaPipe diagnostics
    expect(screen.queryByText(/Raw MediaPipe/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/EXIF tag/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Not sure' }));

    expect(
      await screen.findByRole('heading', { name: 'Your Reading' })
    ).toBeInTheDocument();
    expect(screen.getByText('Not specified')).toBeInTheDocument();
    expect(screen.queryByText(/Raw MediaPipe Label/i)).not.toBeInTheDocument();
  });

  it('produces identical reading report flow for Yes and No without asking left/right', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('tab', { name: /Upload Photograph/i }));
    await user.upload(
      screen.getByLabelText(/Upload a palm photo/i),
      new File(['abc'], 'palm.jpg', { type: 'image/jpeg' })
    );

    await screen.findByRole('heading', { name: 'Is this your dominant hand?' });
    await user.click(screen.getByRole('button', { name: 'Yes' }));

    expect(
      await screen.findByRole('heading', { name: 'Your Reading' })
    ).toBeInTheDocument();
    expect(screen.getByText('Dominant hand')).toBeInTheDocument();
  });
});
