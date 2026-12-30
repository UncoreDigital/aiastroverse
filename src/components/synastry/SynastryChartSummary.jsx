import ZodiacGlyph from '../ZodiacGlyph.jsx';

/**
 * Displays a concise summary of one person's calculated tropical natal chart
 * before the cross-chart synastry analysis.
 */
export default function SynastryChartSummary({ chart, label, accent = 'gold' }) {
  if (!chart) return null;

  const { meta, bigThree, angles, placements } = chart;
  const sun = bigThree.sun;
  const moon = bigThree.moon;
  const asc = angles?.ascendant ?? null;

  return (
    <article
      className={`synastry-summary-card synastry-accent-${accent}`}
      aria-label={`Natal chart summary for ${label}`}
    >
      <header className="synastry-summary-header">
        <div>
          <span className="synastry-summary-badge">
            <span className="synastry-legend-dot" aria-hidden="true" />
            {accent === 'gold' ? 'Inner Ring · Person A' : 'Outer Ring · Person B'}
          </span>
          <h3 className="synastry-summary-name">{label}</h3>
        </div>
        <p className="synastry-summary-meta">
          {meta.dateOfBirth}
          {meta.timeUnknown ? ' · Birth time unknown' : ` · ${meta.timeOfBirth}`}
          <br />
          {meta.city}, {meta.country} ({meta.utcOffsetLabel})
        </p>
      </header>

      <div className="synastry-big-three">
        <div className="synastry-tri-item">
          <span className="synastry-tri-label">Sun</span>
          <div className="synastry-tri-value">
            <ZodiacGlyph id={sun.signId} name={sun.signName} className="synastry-mini-glyph" />
            <span>{sun.signName}</span>
          </div>
          <span className="synastry-tri-deg">{sun.formattedDegree}</span>
        </div>

        <div className="synastry-tri-item">
          <span className="synastry-tri-label">Moon</span>
          {moon.signUncertain ? (
            <>
              <div className="synastry-tri-value">
                <span>Uncertain</span>
              </div>
              <span className="synastry-tri-deg">
                {moon.possibleSigns.join(' / ')}
              </span>
            </>
          ) : (
            <>
              <div className="synastry-tri-value">
                <ZodiacGlyph id={moon.signId} name={moon.signName} className="synastry-mini-glyph" />
                <span>{moon.signName}</span>
              </div>
              <span className="synastry-tri-deg">
                {moon.formattedDegree}
                {meta.timeUnknown ? ' (noon)' : ''}
              </span>
            </>
          )}
        </div>

        <div className="synastry-tri-item">
          <span className="synastry-tri-label">Rising</span>
          {asc ? (
            <>
              <div className="synastry-tri-value">
                <ZodiacGlyph id={asc.signId} name={asc.signName} className="synastry-mini-glyph" />
                <span>{asc.signName}</span>
              </div>
              <span className="synastry-tri-deg">{asc.formattedDegree}</span>
            </>
          ) : (
            <>
              <div className="synastry-tri-value">
                <span className="synastry-muted-val">Unavailable</span>
              </div>
              <span className="synastry-tri-deg">Needs birth time</span>
            </>
          )}
        </div>
      </div>

      {angles?.midheaven && (
        <p className="synastry-mc-line">
          Midheaven (MC): <strong>{angles.midheaven.signName}</strong> ({angles.midheaven.formattedDegree}) · Whole Sign Houses
        </p>
      )}

      <div className="synastry-planets-table-wrap">
        <table className="synastry-planets-table">
          <thead>
            <tr>
              <th scope="col">Body</th>
              <th scope="col">Sign</th>
              <th scope="col">Degree</th>
              {angles && <th scope="col">House</th>}
            </tr>
          </thead>
          <tbody>
            {placements.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="synastry-planet-sym" aria-hidden="true">
                    {p.symbol}
                  </span>{' '}
                  {p.name}
                  {p.retrograde ? (
                    <span className="synastry-retro-tag" title="Apparent retrograde motion">
                      ℞
                    </span>
                  ) : null}
                </td>
                <td>
                  {p.signUncertain ? (
                    <span className="synastry-muted-val">
                      {p.possibleSigns.join(' / ')}*
                    </span>
                  ) : (
                    p.signName
                  )}
                </td>
                <td>{p.signUncertain ? '—' : p.formattedDegree}</td>
                {angles && <td>{p.house ? `H${p.house}` : '—'}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
