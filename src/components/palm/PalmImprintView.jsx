import { useMemo } from 'react';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import {
  IMPRINT_VIEW_H,
  IMPRINT_VIEW_W,
  PALM_LINE_COLORS,
  buildAnatomicalHandOutlinePath,
  buildSmoothLinePath,
  computeImprintViewport,
  resolveImprintHandSide,
} from '../../utils/palmImprintGeometry.js';

const JOINT_INDICES = [2, 3, 6, 7, 10, 11, 14, 15, 18, 19];

/**
 * Large, anatomically proportioned Hand Imprint rendered directly from the user's
 * 21 detected MediaPipe landmarks and aligned palm-line coordinates.
 *
 * - Automatically adjusts left/right thumb orientation without any manual selector.
 * - Transforms outline, joints, mounts, AND all 6 palm lines using the exact same
 *   affine viewport so line coordinates never stretch or drift from the palm.
 * - Renders ONLY genuinely detected / uncertain palm lines (never fabricates lines).
 */
export default function PalmImprintView({
  analysis,
  showLandmarks = false,
  showMounts = true,
}) {
  const { t } = useLanguage();
  const orientation = useMemo(
    () => resolveImprintHandSide(analysis),
    [analysis]
  );

  const viewport = useMemo(() => {
    const dims = analysis?.metadata?.imageDimensions || {};
    return computeImprintViewport({
      landmarks: analysis?.detection?.landmarks || [],
      viewWidth: IMPRINT_VIEW_W,
      viewHeight: IMPRINT_VIEW_H,
      sourceWidth: dims.width || 1,
      sourceHeight: dims.height || 1,
      mirrorX: orientation.shouldMirrorDisplay,
      paddingFraction: 0.06,
    });
  }, [analysis, orientation.shouldMirrorDisplay]);

  const outlinePath = useMemo(
    () =>
      viewport ? buildAnatomicalHandOutlinePath(viewport.viewLandmarks) : '',
    [viewport]
  );

  const renderedLines = useMemo(() => {
    if (!viewport) return [];
    return (analysis?.lineExtraction?.lines || [])
      .filter(
        (line) =>
          (line.status === 'detected' || line.status === 'uncertain') &&
          Array.isArray(line.path) &&
          line.path.length >= 2
      )
      .map((line) => {
        const pts = line.path.map((pt) => viewport.toView(pt));
        const midPt = pts[Math.floor(pts.length / 2)];
        return {
          id: line.id,
          name: line.name,
          status: line.status,
          confidenceLabel: line.confidenceLabel || 'low',
          color: PALM_LINE_COLORS[line.id] || '#dfc07a',
          d: buildSmoothLinePath(pts),
          labelPt: midPt,
        };
      });
  }, [analysis, viewport]);

  const renderedMounts = useMemo(() => {
    if (!viewport || !showMounts) return [];
    return (analysis?.mounts || []).map((m) => ({
      id: m.id,
      name: m.name,
      pt: viewport.toView(m.point),
    }));
  }, [analysis, showMounts, viewport]);

  if (!viewport || !outlinePath) {
    return (
      <div className="palm-imprint-empty">
        <p>{t('palmExtra.imprintUnavailable')}</p>
      </div>
    );
  }

  const lm = viewport.viewLandmarks;
  const wrist = lm[0];
  const thumbCmc = lm[1];
  const indexMcp = lm[5];
  const pinkyMcp = lm[17];

  // Subtle anatomical wrist crease & thenar-heel contour hint grounded in landmarks
  const thenarHint = `M ${((indexMcp.x + thumbCmc.x) * 0.52).toFixed(1)} ${((indexMcp.y + thumbCmc.y) * 0.45).toFixed(1)} Q ${((thumbCmc.x + lm[2].x) * 0.56).toFixed(1)} ${((wrist.y + thumbCmc.y) * 0.52).toFixed(1)} ${wrist.x.toFixed(1)} ${(wrist.y - 6).toFixed(1)}`;
  const wristCrease = `M ${(wrist.x - (pinkyMcp.x - indexMcp.x) * 0.36).toFixed(1)} ${(wrist.y + 4).toFixed(1)} Q ${wrist.x.toFixed(1)} ${(wrist.y + 10).toFixed(1)} ${(wrist.x + (pinkyMcp.x - indexMcp.x) * 0.36).toFixed(1)} ${(wrist.y + 4).toFixed(1)}`;

  return (
    <div className="palm-imprint-stage">
      <div className="palm-imprint-head">
        <span className="palm-imprint-side-badge">{orientation.label}</span>
        {orientation.handSide === 'unknown' && (
          <span className="palm-imprint-note">{t('palmExtra.orientationUncertain')}</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${IMPRINT_VIEW_W} ${IMPRINT_VIEW_H}`}
        className="palm-imprint-svg"
        role="img"
        aria-label={`${orientation.label} showing detected anatomical contour and aligned palm lines`}
      >
        <defs>
          <radialGradient id="imprintPalmFill" cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="rgba(223, 192, 122, 0.22)" />
            <stop offset="52%" stopColor="rgba(183, 169, 230, 0.12)" />
            <stop offset="100%" stopColor="rgba(14, 21, 44, 0.88)" />
          </radialGradient>
          <linearGradient id="imprintStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(240, 223, 168, 0.88)" />
            <stop offset="60%" stopColor="rgba(223, 192, 122, 0.62)" />
            <stop offset="100%" stopColor="rgba(183, 169, 230, 0.58)" />
          </linearGradient>
        </defs>

        {/* Realistic anatomical palm silhouette derived from actual landmarks */}
        <path
          d={outlinePath}
          fill="url(#imprintPalmFill)"
          stroke="url(#imprintStroke)"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Subtle inner palmar contour & wrist crease cues */}
        <path
          d={thenarHint}
          fill="none"
          stroke="rgba(240, 223, 168, 0.16)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d={wristCrease}
          fill="none"
          stroke="rgba(240, 223, 168, 0.2)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        {/* Subtle finger phalanx crease marks at actual detected joints */}
        {JOINT_INDICES.map((idx) => {
          const p = lm[idx];
          const prev = lm[idx - 1];
          const dx = p.x - prev.x;
          const dy = p.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 6.5;
          const ny = (dx / len) * 6.5;
          return (
            <line
              key={idx}
              x1={(p.x - nx).toFixed(1)}
              y1={(p.y - ny).toFixed(1)}
              x2={(p.x + nx).toFixed(1)}
              y2={(p.y + ny).toFixed(1)}
              stroke="rgba(240, 223, 168, 0.2)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          );
        })}

        {/* Optional mount anchor markers */}
        {renderedMounts.map((m) => (
          <g key={m.id}>
            <circle
              cx={m.pt.x}
              cy={m.pt.y}
              r="6"
              fill="rgba(183, 169, 230, 0.16)"
              stroke="rgba(183, 169, 230, 0.55)"
              strokeWidth="1.1"
            />
          </g>
        ))}

        {/* Optional raw 21 landmark dots */}
        {showLandmarks &&
          lm.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="2.4"
              fill="rgba(240, 223, 168, 0.75)"
            />
          ))}

        {/* Extracted palm lines (EXACT aligned coordinates!) */}
        {renderedLines.map((line) => (
          <g key={line.id}>
            <path
              d={line.d}
              fill="none"
              stroke={line.color}
              strokeWidth={line.status === 'uncertain' ? 2.6 : 4.2}
              strokeOpacity={line.status === 'uncertain' ? 0.68 : 0.96}
              strokeDasharray={line.status === 'uncertain' ? '7 5' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx={line.labelPt.x}
              cy={line.labelPt.y}
              r="3.2"
              fill={line.color}
              fillOpacity="0.95"
            />
          </g>
        ))}
      </svg>

      {renderedLines.length > 0 && (
        <ul className="palm-imprint-legend" aria-label="Detected palm lines legend">
          {renderedLines.map((line) => (
            <li key={line.id} className="palm-imprint-legend-item">
              <span
                className="palm-legend-swatch"
                style={{ backgroundColor: line.color }}
                aria-hidden="true"
              />
              <span>
                {line.name.replace(' Line', '')}
                {line.status === 'uncertain' ? ' (faint)' : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
