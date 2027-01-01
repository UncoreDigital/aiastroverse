import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

const LINE_COLORS = {
  heart: '#e08ca4',
  head: '#b7a9e6',
  life: '#a8b88a',
  fate: '#dfc07a',
  sun: '#7eb2cf',
  mercury: '#8fd4c1',
};

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

/**
 * Renders the user's actual palm photograph overlaid with:
 * - Subtle MediaPipe 21-landmark skeleton
 * - Palm ROI frame
 * - Mount approximation dots
 * - ONLY genuinely detected experimental ridge paths (never draws fake lines!)
 * Shows an honest fallback state when no photograph or image load fails.
 */
export default function PalmAnnotatedCanvas({
  imageUrl,
  analysis,
  lineLabels = null,
  showLandmarks = true,
  showMounts = true,
}) {
  const { t } = useLanguage();
  const canvasRef = useRef(null);
  const [loadFailed, setLoadFailed] = useState(false);

  const hasImage = Boolean(imageUrl && analysis);
  const hasAnnotations = Boolean(
    analysis?.detection?.landmarks?.length >= 21 ||
      (analysis?.lineExtraction?.lines || []).some(
        (l) => (l.status === 'detected' || l.status === 'uncertain') && l.path?.length >= 2
      )
  );

  useEffect(() => {
    setLoadFailed(false);
    if (!imageUrl || !canvasRef.current || !analysis) return undefined;

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const maxW = 900;
      const scale = Math.min(1, maxW / Math.max(img.naturalWidth || 1, 1));
      const w = Math.round((img.naturalWidth || 640) * scale);
      const h = Math.round((img.naturalHeight || 480) * scale);
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);

      // ROI box
      const roi = analysis.lineExtraction?.roiCorners || [];
      if (roi.length === 4) {
        ctx.save();
        ctx.strokeStyle = 'rgba(223, 192, 122, 0.58)';
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(roi[0].x * w, roi[0].y * h);
        for (let i = 1; i < 4; i += 1) {
          ctx.lineTo(roi[i].x * w, roi[i].y * h);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // MediaPipe hand landmarks
      const landmarks = analysis.detection?.landmarks || [];
      if (showLandmarks && landmarks.length >= 21) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 242, 235, 0.36)';
        ctx.lineWidth = 1.4;
        for (const [a, b] of HAND_CONNECTIONS) {
          ctx.beginPath();
          ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
          ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
          ctx.stroke();
        }
        for (const pt of landmarks) {
          ctx.beginPath();
          ctx.arc(pt.x * w, pt.y * h, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(240, 223, 168, 0.9)';
          ctx.fill();
        }
        ctx.restore();
      }

      // Major mount approximations
      if (showMounts && analysis.mounts?.length) {
        ctx.save();
        for (const m of analysis.mounts) {
          ctx.beginPath();
          ctx.arc(m.point.x * w, m.point.y * h, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(183, 169, 230, 0.28)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(183, 169, 230, 0.85)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Detected & uncertain principal lines ONLY (never draws fake lines!)
      const lines = analysis.lineExtraction?.lines || [];
      for (const line of lines) {
        if (
          (line.status !== 'detected' && line.status !== 'uncertain') ||
          !line.path ||
          line.path.length < 2
        ) {
          continue;
        }
        const isUncertain = line.status === 'uncertain';
        const color = LINE_COLORS[line.id] || '#dfc07a';
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = isUncertain ? 0.72 : 0.96;
        ctx.lineWidth = isUncertain ? 2.4 : 3.4;
        if (isUncertain) ctx.setLineDash([7, 5]);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(line.path[0].x * w, line.path[0].y * h);
        for (let i = 1; i < line.path.length; i += 1) {
          ctx.lineTo(line.path[i].x * w, line.path[i].y * h);
        }
        ctx.stroke();

        const labelPt = line.path[Math.floor(line.path.length / 2)];
        const displayName = lineLabels?.[line.id] || line.name;
        const text = isUncertain ? `${displayName} (?)` : displayName;
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans Gujarati", "Noto Sans Devanagari", sans-serif';
        const tw = ctx.measureText(text).width;
        const boxX = Math.max(6, Math.min(w - tw - 16, labelPt.x * w - tw / 2 - 6));
        const boxY = Math.max(6, labelPt.y * h - 24);
        ctx.fillStyle = 'rgba(7, 11, 24, 0.88)';
        ctx.fillRect(boxX, boxY, tw + 12, 20);
        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.fillText(text, boxX + 6, boxY + 14.5);
        ctx.restore();
      }
    };
    img.onerror = () => {
      if (!cancelled) setLoadFailed(true);
    };
    img.src = imageUrl;

    return () => {
      cancelled = true;
    };
  }, [imageUrl, analysis, lineLabels, showLandmarks, showMounts]);

  if (!hasImage || loadFailed) {
    return (
      <div className="palm-annotated-fallback" role="status">
        <p>{t('palmExtra.annotatedUnavailable')}</p>
      </div>
    );
  }

  return (
    <div className="palm-annotated-wrap">
      <canvas
        ref={canvasRef}
        className="palm-annotated-canvas"
        aria-label={t('palmExtra.annotatedAria')}
      />
      {!hasAnnotations && (
        <p className="palm-annotated-note" role="status">
          {t('palmExtra.noAnnotationsFound')}
        </p>
      )}
    </div>
  );
}
