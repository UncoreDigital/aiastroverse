import { ZODIAC_SIGNS } from '../data/zodiacSigns.js';
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { getPlanetLabel, getSignLabel } from '../i18n/readings/zodiacLabels.js';

const ELEMENT_COLORS = {
  Fire: '#d9956e',
  Earth: '#a8b88a',
  Air: '#b7a9e6',
  Water: '#7eb2cf',
};

/**
 * Interactive SVG natal chart wheel.
 * When Ascendant is known, rotates the zodiac ring so the Ascendant sits at the
 * traditional 9 o'clock horizon (left), showing all 12 Whole Sign houses.
 * When birth time is unknown, displays 0° Aries at 9 o'clock with NO fabricated
 * Ascendant or house lines.
 */
export default function NatalChartWheel({ chart }) {
  const { lang, t } = useLanguage();
  const [selectedPlanetId, setSelectedPlanetId] = useState(null);

  const hasAngles = Boolean(chart.angles);
  const rotationOffset = hasAngles ? chart.angles.ascendant.longitude : 0;

  // Map ecliptic longitude to SVG angle (180° = 9 o'clock, counter-clockwise zodiac order).
  const lonToSvgRad = (lon) => {
    const relative = lon - rotationOffset;
    return ((180 - relative) * Math.PI) / 180;
  };

  const cx = 210;
  const cy = 210;
  const outerR = 188;
  const signInnerR = 152;
  const planetR = 122;
  const aspectR = 92;

  const visiblePlanets = chart.placements.filter((p) => !p.signUncertain);
  const selectedPlanet =
    visiblePlanets.find((p) => p.id === selectedPlanetId) || null;

  const pointAt = (r, lon) => {
    const rad = lonToSvgRad(lon);
    return {
      x: cx + Math.cos(rad) * r,
      y: cy + Math.sin(rad) * r,
    };
  };

  return (
    <div className="wheel-wrapper">
      <svg
        viewBox="0 0 420 420"
        className="natal-wheel-svg"
        role="img"
        aria-label={`Interactive natal birth chart wheel${
          hasAngles ? ` with ${chart.angles.ascendant.signName} Rising` : ' (birth time unknown; no houses)'
        }`}
      >
        <defs>
          <radialGradient id="wheelBgGrad" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#141d3c" />
            <stop offset="100%" stopColor="#080d1f" />
          </radialGradient>
        </defs>

        <circle
          cx={cx}
          cy={cy}
          r={outerR}
          fill="url(#wheelBgGrad)"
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
          r={aspectR}
          fill="rgba(7, 11, 24, 0.55)"
          stroke="rgba(183, 169, 230, 0.22)"
          strokeWidth="1"
        />

        {/* 12 Zodiac Sign Divisions */}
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
              {hasAngles && (
                <line
                  x1={pInner.x}
                  y1={pInner.y}
                  x2={pointAt(aspectR, startLon).x}
                  y2={pointAt(aspectR, startLon).y}
                  stroke="rgba(183, 169, 230, 0.14)"
                  strokeWidth="0.8"
                  strokeDasharray="2 3"
                />
              )}
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={ELEMENT_COLORS[sign.element]}
                fontSize="15"
                fontFamily="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif"
              >
                {sign.symbol}
              </text>
            </g>
          );
        })}

        {/* Horizon & Meridian Axes when birth time is known */}
        {hasAngles && (
          <g>
            <line
              x1={cx - outerR}
              y1={cy}
              x2={cx + outerR}
              y2={cy}
              stroke="rgba(223, 192, 122, 0.65)"
              strokeWidth="1.4"
            />
            <text x={cx - outerR + 10} y={cy - 8} fill="#f0dfa8" fontSize="9.5" fontWeight="700">
              ASC
            </text>
            <text x={cx + outerR - 26} y={cy - 8} fill="#f0dfa8" fontSize="9.5" fontWeight="700">
              DSC
            </text>
          </g>
        )}

        {/* Major Aspect Lines inside inner ring */}
        {chart.aspects.slice(0, 14).map((asp) => {
          const pA = chart.placementMap[asp.bodyAId];
          const pB = chart.placementMap[asp.bodyBId];
          if (!pA || !pB || pA.signUncertain || pB.signUncertain) return null;

          const ptA = pointAt(aspectR - 2, pA.longitude);
          const ptB = pointAt(aspectR - 2, pB.longitude);
          const isHighlighted =
            selectedPlanetId === asp.bodyAId || selectedPlanetId === asp.bodyBId;
          const stroke =
            asp.aspectId === 'trine' || asp.aspectId === 'sextile'
              ? 'rgba(183, 169, 230, 0.55)'
              : asp.aspectId === 'square' || asp.aspectId === 'opposition'
              ? 'rgba(217, 149, 110, 0.5)'
              : 'rgba(223, 192, 122, 0.65)';

          return (
            <line
              key={asp.id}
              x1={ptA.x}
              y1={ptA.y}
              x2={ptB.x}
              y2={ptB.y}
              stroke={stroke}
              strokeWidth={isHighlighted ? 2 : 0.9}
              opacity={selectedPlanetId && !isHighlighted ? 0.18 : 0.9}
            />
          );
        })}

        {/* Planetary Placement Markers */}
        {visiblePlanets.map((planet) => {
          const pt = pointAt(planetR, planet.longitude);
          const isSelected = selectedPlanetId === planet.id;
          return (
            <g
              key={planet.id}
              className="wheel-planet-node"
              onClick={() =>
                setSelectedPlanetId((prev) => (prev === planet.id ? null : planet.id))
              }
              role="button"
              tabIndex={0}
              aria-label={`${planet.name} in ${planet.signName} ${planet.formattedDegree}${
                planet.house ? `, House ${planet.house}` : ''
              }`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedPlanetId((prev) => (prev === planet.id ? null : planet.id));
                }
              }}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 14 : 11.5}
                fill={isSelected ? 'rgba(223, 192, 122, 0.25)' : '#0c1328'}
                stroke={isSelected ? '#f0dfa8' : ELEMENT_COLORS[planet.sign.element]}
                strokeWidth={isSelected ? 1.8 : 1.1}
              />
              <text
                x={pt.x}
                y={pt.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#f5f2eb"
                fontSize="12"
                fontFamily="Segoe UI Symbol, Apple Symbols, Noto Sans Symbols, serif"
              >
                {planet.symbol}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="wheel-inspector" aria-live="polite">
        {selectedPlanet ? (
          <p>
            <strong>
              {selectedPlanet.symbol} {getPlanetLabel(selectedPlanet.id, selectedPlanet.name, lang)}
            </strong>{' '}
            · {getSignLabel(selectedPlanet.signId, lang)} ({selectedPlanet.formattedDegree})
            {selectedPlanet.house ? ` · ${t('vedicExtra.houseWord')} ${selectedPlanet.house}` : ''}
            {selectedPlanet.retrograde ? ' · ℞' : ''}
          </p>
        ) : (
          <p>
            {hasAngles
              ? lang === 'gu'
                ? 'અંશ, રાશિ અને ભાવ જોવા ચક્ર પર કોઈપણ ગ્રહ પર ક્લિક કરો.'
                : lang === 'hi'
                ? 'अंश, राशि और भाव देखने के लिए चक्र पर किसी भी ग्रह पर क्लिक करें।'
                : 'Click any planet glyph on the wheel to inspect its exact degree, sign, and house.'
              : lang === 'gu'
              ? 'જન્મ સમય ખબર નથી — ચક્રમાં ફક્ત ગ્રહોની સ્થિતિ છે (લગ્ન અને ભાવ નથી).'
              : lang === 'hi'
              ? 'जन्म समय पता नहीं — चक्र में केवल ग्रहों की स्थिति है (लग्न और भाव नहीं)।'
              : 'Birth time unknown — wheel shows planetary longitudes only, with no Ascendant or houses.'}
          </p>
        )}
      </div>
    </div>
  );
}
