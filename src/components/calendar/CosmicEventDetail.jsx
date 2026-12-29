import { Link } from 'react-router-dom';
import MoonVisual from '../MoonVisual.jsx';
import { formatApiReadingDate } from '../../utils/dateUtils.js';

const CATEGORY_LABELS = {
  lunar: 'Lunar Phase',
  ingress: 'Sign Ingress',
  retrograde: 'Retrograde',
  aspect: 'Major Aspect',
};

export default function CosmicEventDetail({
  dateKey,
  moonDetails,
  events = [],
  activeRetrogrades = [],
  personalTransits = [],
  hasBirthProfile = false,
}) {
  return (
    <aside className="cc-detail-panel" aria-labelledby="cc-detail-heading">
      <div className="cc-detail-header">
        <div>
          <p className="feature-highlight-eyebrow">Selected Day · Asia/Kolkata</p>
          <h2 id="cc-detail-heading" className="cc-detail-date">
            {formatApiReadingDate(dateKey)}
          </h2>
        </div>
        {moonDetails && (
          <div className="cc-detail-moon">
            <MoonVisual
              illumination={moonDetails.illumination}
              waxing={moonDetails.waxing}
              size={44}
              label={`${moonDetails.phaseName} (${moonDetails.illuminationPercent}%)`}
            />
            <div>
              <strong>{moonDetails.phaseName}</strong>
              <span>{moonDetails.illuminationPercent.toFixed(1)}% lit</span>
            </div>
          </div>
        )}
      </div>

      {activeRetrogrades.length > 0 && (
        <div className="cc-retro-strip">
          <span className="cc-retro-label">Retrograde on this date:</span>
          <div className="cc-retro-pills">
            {activeRetrogrades.map((planet) => (
              <span key={planet.id} className="record-badge">
                {planet.symbol} {planet.name} ℞ · {planet.signName}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Personalised transits to user's saved birth chart when available */}
      {hasBirthProfile ? (
        <div className="cc-personal-box">
          <p className="context-badge">Personalised Transit Check (From Your Birth Profile)</p>
          {personalTransits.length > 0 ? (
            <ul className="cc-personal-list">
              {personalTransits.map((tr) => (
                <li key={tr.id}>
                  <strong>
                    {tr.transitSymbol} {tr.transitBody} ({tr.transitSign}){' '}
                    {tr.aspectSymbol} {tr.aspectName} natal {tr.natalBody} ({tr.natalSign})
                  </strong>
                  <span>Orb {tr.orb}° · {tr.interpretation}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="space-muted-note">
              No tight exact transits (within 2.5° orb) to your natal personal
              planets on this date.
            </p>
          )}
        </div>
      ) : (
        <div className="cc-personal-box cc-personal-prompt">
          <p>
            Want personalised transit highlights against your own birth chart?{' '}
            <Link to="/birth-chart" className="text-arrow-link">
              Set up My Cosmic Profile →
            </Link>
          </p>
        </div>
      )}

      {/* Calculated events on this IST date */}
      <div className="cc-events-stack">
        {events.length === 0 ? (
          <div className="cc-empty-day">
            <span aria-hidden="true">✧</span>
            <p>
              No exact major events occur on this IST calendar date under the
              selected filter. Select a highlighted date or browse the month list
              below.
            </p>
          </div>
        ) : (
          events.map((ev) => (
            <article key={ev.id} className={`cc-event-card cat-${ev.category}`}>
              <div className="cc-event-top">
                <span className={`cc-cat-tag cat-${ev.category}`}>
                  {CATEGORY_LABELS[ev.category] || ev.category}
                </span>
                <time dateTime={ev.dateUtcIso} className="cc-event-time">
                  {ev.timeIst}
                </time>
              </div>

              <h3 className="cc-event-title">{ev.title}</h3>

              {ev.planetLabels?.length > 0 && (
                <p className="cc-event-meta">
                  Bodies: {ev.planetLabels.join(' & ')}
                  {ev.sign?.name ? ` · ${ev.sign.name}` : ''}
                </p>
              )}

              <div className="cc-layer-box cc-layer-astro">
                <span className="cc-layer-label">Astronomical Calculation</span>
                <p>{ev.astronomyFact}</p>
              </div>

              <div className="cc-layer-box cc-layer-meaning">
                <span className="cc-layer-label">Traditional Interpretation</span>
                <p>{ev.astrologyMeaning}</p>
              </div>

              <p className="cc-reflection">
                <strong>Reflect:</strong> {ev.reflection}
              </p>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}
