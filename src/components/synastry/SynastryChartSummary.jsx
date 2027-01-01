import ZodiacGlyph from '../ZodiacGlyph.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

/**
 * Displays a concise summary of one person's calculated tropical natal chart
 * before the cross-chart synastry analysis.
 */
export default function SynastryChartSummary({ chart, label, accent = 'gold' }) {
  const { t } = useLanguage();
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
            {accent === 'gold' ? t('synastryExtra.innerRingLabel') : t('synastryExtra.outerRingLabel')}
          </span>
          <h3 className="synastry-summary-name">{label}</h3>
        </div>
        <p className="synastry-summary-meta">
          {meta.dateOfBirth}
          {meta.timeUnknown ? ` · ${t('synastryExtra.birthTimeUnknownShort')}` : ` · ${meta.timeOfBirth}`}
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
                <span>{t('synastryExtra.uncertain')}</span>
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
                <span className="synastry-muted-val">{t('synastryExtra.unavailable')}</span>
              </div>
              <span className="synastry-tri-deg">{t('synastryExtra.needsBirthTime')}</span>
            </>
          )}
        </div>
      </div>

      {angles?.midheaven && (
        <p className="synastry-mc-line">
          {t('synastryExtra.midheavenLabel')}: <strong>{angles.midheaven.signName}</strong> ({angles.midheaven.formattedDegree}) · {t('synastryExtra.wholeSignNote')}
        </p>
      )}

      <div className="synastry-planets-table-wrap">
        <table className="synastry-planets-table">
          <thead>
            <tr>
              <th scope="col">{t('synastryExtra.bodyCol')}</th>
              <th scope="col">{t('synastryExtra.signCol')}</th>
              <th scope="col">{t('synastryExtra.degreeCol')}</th>
              {angles && <th scope="col">{t('synastryExtra.houseCol')}</th>}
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
