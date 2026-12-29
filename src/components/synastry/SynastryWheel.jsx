import { useState } from 'react';
import { ZODIAC_SIGNS } from '../../data/zodiacSigns.js';
import { SYNASTRY_ASPECTS } from '../../data/synastryConfig.js';
import { getSynastryWheelPoint } from '../../utils/synastry.js';

const ELEMENT_COLORS = {
  Fire: '#d9956e',
  Earth: '#a8b88a',
  Air: '#b7a9e6',
  Water: '#7eb2cf',
};

const PERSON_A_COLOR = '#dfc07a';
const PERSON_B_COLOR = '#b7a9e6';

/**
 * Interactive dual-chart SVG synastry wheel.
 * - Outer zodiac band rotated to Person A's Ascendant when known, or 0° Aries
 *   when Person A's birth time is unknown (no fabricated Ascendant/houses).
 * - Person A placements plotted on the inner gold ring.
 * - Person B placements plotted on the outer lavender ring.
 * - Inner aspect chords connect exact calculated ecliptic longitudes between
 *   Person A and Person B, color-coded by aspect type.
 */
export default function SynastryWheel({
  chartA,
  chartB,
  personALabel,
  personBLabel,
  aspects = [],
  activeAspectFilter = 'all',
}) {
  const [selected, setSelected] = useState(null);

  if (!chartA || !chartB) return null;

  const hasAnglesA = Boolean(chartA.angles?.ascendant);
  const rotationOffset = hasAnglesA ? chartA.angles.ascendant.longitude : 0;

  const cx = 230;
  const cy = 230;
  const outerR = 208;
  const signInnerR = 176;
  const ringBR = 154; // Person B (outer planetary ring, lavender)
  const ringAR = 124; // Person A (inner planetary ring, gold)
  const aspectR = 100;

  const pointAt = (r, lon) => getSynastryWheelPoint(lon, rotationOffset, r, cx, cy);

  const visibleA = chartA.placements.filter((p) => !p.signUncertain);
  const visibleB = chartB.placements.filter((p) => !p.signUncertain);

  const filteredAspects =
    activeAspectFilter === 'all'
      ? aspects
      : aspects.filter((a) => a.aspectId === activeAspectFilter);

  const isHighlightedAspect = (asp) => {
    if (!selected) return true;
    if (selected.type === 'aspect') return selected.id === asp.id;
    if (selected.type === 'planetA') return asp.bodyAId === selected.id;
    if (selected.type === 'planetB') return asp.bodyBId === selected.id;
    return true;
  };

  const selectedAspect =
    selected?.type === 'aspect'
      ? aspects.find((a) => a.id === selected.id) || null
      : null;

  const selectedPlanet =
    selected?.type === 'planetA'
      ? visibleA.find((p) => p.id === selected.id)
      : selected?.type === 'planetB'
      ? visibleB.find((p) => p.id === selected.id)
      : null;

  return (
    <div className="synastry-wheel-panel">
      <svg
        viewBox="0 0 460 460"
        className="synastry-wheel-svg"
        role="img"
        aria-label={`Dual synastry chart wheel comparing ${personALabel} (gold inner ring) and ${personBLabel} (lavender outer ring) with ${filteredAspects.length} displayed cross-chart aspects`}
      >
        <defs>
          <radialGradient id="synastryBgGrad" cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#141d3c" />
            <stop offset="100%" stopColor="#070b18" />
          </radialGradient>
        </defs>

        {/* Wheel base rings */}
        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill="url(#synastryBgGrad)"
          stroke="rgba(223, 192, 122, 0.45)"
          strokeWidth="1.5"
        />
        <circle
          cx={cx}
          cy={cy}
          r={signInnerR}
          fill="none"
          stroke="rgba(223, 192, 122, 0.35)"
          strokeWidth="1"
        />
        <circle
          cx={cx}
          cy={cy}
          r={ringBR}
          fill="none"
          stroke="rgba(183, 169, 230, 0.16)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle
          cx={cx}
          cy={cy}
          r={ringAR}
          fill="none"
          stroke="rgba(223, 192, 122, 0.16)"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
        <circle
          cx={cx}
          cy={cy}
          r={aspectR}
          fill="rgba(7, 11, 24, 0.65)"
          stroke="rgba(183, 169, 230, 0.25)"
          strokeWidth="1"
        />

        {/* 12 Zodiac Sign Segments */}
        {ZODIAC_SIGNS.map((sign, idx) => {
          const startLon = idx * 30;
          const midLon = startLon + 15;
          const pOuter = pointAt(outerR, startLon);
          const pInner = pointAt(signInnerR, startLon);
          const labelPt = pointAt((outerR + signInnerR) / 2, midLon);

          return (
            <g key={sign.id}>
              <line
                x1={pOuter.x}
                y1={pOuter.y}
                x2={pInner.x}
                y2={pInner.y}
                stroke="rgba(223, 192, 122, 0.28)"
                strokeWidth="0.9"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={ELEMENT_COLORS[sign.element]}
                fontSize="14.5"
                fontFamily="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif"
              >
                {sign.symbol}
              </text>
            </g>
          );
        })}

        {/* Horizon axis when Person A's Ascendant is known */}
        {hasAnglesA && (
          <g>
            <line
              x1={cx - outerR}
              y1={cy}
              x2={cx + outerR}
              y2={cy}
              stroke="rgba(223, 192, 122, 0.5)"
              strokeWidth="1.2"
            />
            <text x={cx - outerR + 8} y={cy - 7} fill="#f0dfa8" fontSize="9" fontWeight="700">
              AC·A
            </text>
            <text x={cx + outerR - 30} y={cy - 7} fill="#f0dfa8" fontSize="9" fontWeight="700">
              DC·A
            </text>
          </g>
        )}

        {/* Cross-chart aspect lines */}
        {filteredAspects.map((asp) => {
          const ptA = pointAt(aspectR - 1, asp.bodyALongitude);
          const ptB = pointAt(aspectR - 1, asp.bodyBLongitude);
          const active = isHighlightedAspect(asp);

          return (
            <line
              key={asp.id}
              x1={ptA.x}
              y1={ptA.y}
              x2={ptB.x}
              y2={ptB.y}
              stroke={asp.color}
              strokeWidth={selected?.id === asp.id ? 2.6 : active ? 1.25 : 0.7}
              strokeDasharray={asp.dashArray || undefined}
              opacity={active ? 0.85 : 0.14}
              className="synastry-aspect-line"
              onClick={() =>
                setSelected((prev) =>
                  prev?.type === 'aspect' && prev.id === asp.id
                    ? null
                    : { type: 'aspect', id: asp.id }
                )
              }
            />
          );
        })}

        {/* Person B markers (outer lavender ring) */}
        {visibleB.map((planet) => {
          const pt = pointAt(ringBR, planet.longitude);
          const isSelected = selected?.type === 'planetB' && selected.id === planet.id;
          return (
            <g
              key={`B-${planet.id}`}
              className="wheel-planet-node"
              role="button"
              tabIndex={0}
              aria-label={`${personBLabel} ${planet.name} in ${planet.signName} ${planet.formattedDegree}`}
              onClick={() =>
                setSelected((prev) =>
                  prev?.type === 'planetB' && prev.id === planet.id
                    ? null
                    : { type: 'planetB', id: planet.id }
                )
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected((prev) =>
                    prev?.type === 'planetB' && prev.id === planet.id
                      ? null
                      : { type: 'planetB', id: planet.id }
                  );
                }
              }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 12.5 : 10}
                fill={isSelected ? 'rgba(183, 169, 230, 0.3)' : '#10162c'}
                stroke={PERSON_B_COLOR}
                strokeWidth={isSelected ? 2 : 1.15}
              />
              <text
                x={pt.x}
                y={pt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#efeaff"
                fontSize="10.5"
                fontFamily="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif"
              >
                {planet.symbol}
              </text>
            </g>
          );
        })}

        {/* Person A markers (inner gold ring) */}
        {visibleA.map((planet) => {
          const pt = pointAt(ringAR, planet.longitude);
          const isSelected = selected?.type === 'planetA' && selected.id === planet.id;
          return (
            <g
              key={`A-${planet.id}`}
              className="wheel-planet-node"
              role="button"
              tabIndex={0}
              aria-label={`${personALabel} ${planet.name} in ${planet.signName} ${planet.formattedDegree}`}
              onClick={() =>
                setSelected((prev) =>
                  prev?.type === 'planetA' && prev.id === planet.id
                    ? null
                    : { type: 'planetA', id: planet.id }
                )
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected((prev) =>
                    prev?.type === 'planetA' && prev.id === planet.id
                      ? null
                      : { type: 'planetA', id: planet.id }
                  );
                }
              }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 12.5 : 10}
                fill={isSelected ? 'rgba(223, 192, 122, 0.28)' : '#0d1324'}
                stroke={PERSON_A_COLOR}
                strokeWidth={isSelected ? 2 : 1.15}
              />
              <text
                x={pt.x}
                y={pt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#fff6df"
                fontSize="10.5"
                fontFamily="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif"
              >
                {planet.symbol}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="synastry-wheel-legend" aria-label="Synastry wheel legend">
        <div className="synastry-legend-rings">
          <span>
            <i className="legend-ring-dot" style={{ background: PERSON_A_COLOR }} aria-hidden="true" />
            {personALabel} (Inner ring)
          </span>
          <span>
            <i className="legend-ring-dot" style={{ background: PERSON_B_COLOR }} aria-hidden="true" />
            {personBLabel} (Outer ring)
          </span>
        </div>

        <div className="synastry-legend-aspects">
          {SYNASTRY_ASPECTS.map((asp) => (
            <span key={asp.id} className="synastry-legend-aspect">
              <svg width="22" height="8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="22"
                  y2="4"
                  stroke={asp.color}
                  strokeWidth="2"
                  strokeDasharray={asp.dashArray || undefined}
                />
              </svg>
              {asp.symbol} {asp.name} ({asp.angle}°)
            </span>
          ))}
        </div>
      </div>

      <div className="wheel-inspector" aria-live="polite">
        {selectedAspect ? (
          <p>
            <strong>
              {personALabel}’s {selectedAspect.bodyA} {selectedAspect.aspectSymbol}{' '}
              {personBLabel}’s {selectedAspect.bodyB}
            </strong>{' '}
            ({selectedAspect.exactSeparation.toFixed(1)}° sep · {selectedAspect.orb.toFixed(1)}° orb)
            — {selectedAspect.toneLabel}
          </p>
        ) : selectedPlanet ? (
          <p>
            <strong>
              {selected.type === 'planetA' ? personALabel : personBLabel}’s{' '}
              {selectedPlanet.symbol} {selectedPlanet.name}
            </strong>{' '}
            in {selectedPlanet.signName} ({selectedPlanet.formattedDegree})
            {selectedPlanet.retrograde ? ' · Retrograde (℞)' : ''}
          </p>
        ) : (
          <p>
            {hasAnglesA
              ? `Oriented to ${personALabel}’s Ascendant. Select any planet marker or aspect line to highlight connections.`
              : 'Birth time unknown for Person A — wheel is oriented to 0° Aries with no Ascendant or houses plotted.'}
          </p>
        )}
      </div>
    </div>
  );
}
