import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { localizePersonalDaily } from '../i18n/readings/westernTranslations.js';

export default function PersonalDailyReading({
  reading: rawReading,
  compact = false,
  showProfileLink = false,
}) {
  const { lang } = useLanguage();
  const reading = localizePersonalDaily(rawReading, lang);
  if (!reading) return null;

  const sectionEntries = Object.entries(reading.sections || {});
  const visibleSections = compact
    ? sectionEntries.filter(([key]) =>
        ['overview', 'career', 'relationships', 'guidance'].includes(key)
      )
    : sectionEntries;

  return (
    <section
      className="personal-daily-card"
      aria-label="Personalised daily transit reading"
    >
      <div className="personal-daily-header">
        <div>
          <span className="personal-badge">
            Personalised Natal Transit Reading
          </span>
          <h3 className="insight-title">
            Your Sky Today · {reading.dateKey}
          </h3>
          <p className="personal-meta-line">
            Calculated at 12:00 IST
            {reading.chartRuler
              ? ` · ${reading.chartRuler.source}: ${reading.chartRuler.name} in ${reading.chartRuler.signName}${
                  reading.chartRuler.house ? ` (H${reading.chartRuler.house})` : ''
                }`
              : ''}
          </p>
        </div>

        {showProfileLink && (
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            Full Birth Chart →
          </Link>
        )}
      </div>

      {reading.limitations?.length > 0 && (
        <div className="partial-warning" role="status">
          {reading.limitations.join(' ')}
        </div>
      )}

      <div className="personal-sections-grid">
        {visibleSections.map(([key, sec]) => (
          <article key={key} className="personal-section-box">
            <h4>{sec.title}</h4>
            <p>{sec.text}</p>
          </article>
        ))}
      </div>

      <details className="horoscope-factors-drawer personal-trace-drawer">
        <summary>
          Traceable Transit Factors ({reading.rankedTransits?.length || 0} calculated)
        </summary>
        <div className="horoscope-factors-body">
          {reading.rankedTransits?.length > 0 ? (
            <div className="horoscope-factor-list">
              <ul>
                {reading.rankedTransits.slice(0, 10).map((f) => (
                  <li key={f.id}>
                    <strong>
                      {f.transitingSymbol} {f.transitingBody} ({f.transitingDegree}{' '}
                      {f.transitingSign}
                      {f.transitingRetrograde ? ' ℞' : ''}) {f.aspectSymbol}{' '}
                      {f.aspect} natal {f.natalTarget} ({f.natalSign})
                    </strong>
                    <span>
                      {f.orb != null ? `Orb ${f.orb}°` : ''}
                      {f.applyingStatus ? ` · ${f.applyingStatus}` : ''}
                      {f.transitedHouse ? ` · House ${f.transitedHouse}` : ''}
                      {f.weightScore != null ? ` · Weight ${f.weightScore}` : ''}
                      {' — '}
                      {f.rationale}
                      {f.limitation ? ` (${f.limitation})` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p>
              No major transit-to-natal aspects fell within configured orb limits
              at 12:00 IST today.
            </p>
          )}
          <p className="horoscope-factors-note">{reading.disclaimer}</p>
        </div>
      </details>
    </section>
  );
}
