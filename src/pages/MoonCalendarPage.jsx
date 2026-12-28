import { useMemo, useState } from 'react';
import { MOON_PHASE_GUIDE } from '../data/moonPhasesData.js';
import {
  buildLunarMonthCalendar,
  formatIstDateTime,
  getKolkataYearMonth,
  getMoonPhaseDetails,
} from '../utils/moonCalculations.js';
import { formatApiReadingDate, getKolkataDateKey } from '../utils/dateUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatMonthTitle(year, monthIndex) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
}

export default function MoonCalendarPage() {
  const { now } = useCosmic();
  const initialYM = useMemo(() => getKolkataYearMonth(now), [now]);
  const todayKey = useMemo(() => getKolkataDateKey(now), [now]);

  const [viewYear, setViewYear] = useState(initialYM.year);
  const [viewMonth, setViewMonth] = useState(initialYM.monthIndex);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const monthCells = useMemo(
    () => buildLunarMonthCalendar(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  // Selected date lunar readout: use exact `now` if inspecting today, else 12:00 IST on chosen day.
  const activeDetails = useMemo(() => {
    if (selectedDateKey === todayKey) {
      return getMoonPhaseDetails(now);
    }
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    return getMoonPhaseDetails(new Date(Date.UTC(y, m - 1, d, 6, 30, 0)));
  }, [selectedDateKey, todayKey, now]);

  const monthEvents = useMemo(
    () => monthCells.filter((cell) => !cell.empty && cell.exactEvent),
    [monthCells]
  );

  const shiftMonth = (delta) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  const handleJumpToday = () => {
    setViewYear(initialYM.year);
    setViewMonth(initialYM.monthIndex);
    setSelectedDateKey(todayKey);
  };

  return (
    <div className="feature-page container">
      <PageMeta
        title="Moon Phase Calendar"
        description="Track current moon phase, illumination, lunar age, and upcoming New and Full Moons calculated astronomically in India Standard Time."
        path="/moon"
      />
      <section className="page-hero" aria-labelledby="moon-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Astronomical Lunar Ephemeris · Asia/Kolkata</p>
        <h1 id="moon-heading" className="page-title">
          Moon Phase Calendar
        </h1>
        <p className="page-subtitle">
          Track the lunar cycle with astronomical calculations for illumination,
          moon age, and upcoming New and Full Moons in India Standard Time.
        </p>
      </section>

      <section className="moon-spotlight-card" aria-label="Selected date moon details">
        <div className="moon-spotlight-visual">
          <MoonVisual
            illumination={activeDetails.illumination}
            waxing={activeDetails.waxing}
            size={156}
            label={`${activeDetails.phaseName} (${activeDetails.illuminationPercent}% illuminated)`}
          />
          <span className="meta-pill">
            {selectedDateKey === todayKey ? 'Current Live Phase' : 'Noon IST Snapshot'}
          </span>
        </div>

        <div className="moon-spotlight-info">
          <p className="moon-selected-date">
            {formatApiReadingDate(selectedDateKey)}
          </p>
          <h2 className="moon-phase-title">{activeDetails.phaseName}</h2>

          <div className="moon-stats-grid">
            <div className="moon-stat">
              <span className="moon-stat-label">Illumination</span>
              <span className="moon-stat-value">
                {activeDetails.illuminationPercent.toFixed(1)}%
              </span>
            </div>
            <div className="moon-stat">
              <span className="moon-stat-label">Moon Age</span>
              <span className="moon-stat-value">
                {activeDetails.ageDays.toFixed(1)} days
              </span>
            </div>
            <div className="moon-stat">
              <span className="moon-stat-label">Elongation</span>
              <span className="moon-stat-value">
                {activeDetails.elongationDeg.toFixed(1)}°
              </span>
            </div>
            <div className="moon-stat">
              <span className="moon-stat-label">Cycle</span>
              <span className="moon-stat-value">
                {activeDetails.waxing ? 'Waxing' : 'Waning'}
              </span>
            </div>
          </div>

          <div className="moon-upcoming-row">
            <div className="upcoming-event-box">
              <span className="upcoming-label">Next Full Moon (IST)</span>
              <span className="upcoming-date">
                {formatIstDateTime(activeDetails.nextFullMoon)}
              </span>
            </div>
            <div className="upcoming-event-box">
              <span className="upcoming-label">Next New Moon (IST)</span>
              <span className="upcoming-date">
                {formatIstDateTime(activeDetails.nextNewMoon)}
              </span>
            </div>
          </div>

          <div className="moon-dual-context">
            <div className="context-box context-astronomy">
              <span className="context-badge">Astronomical Calculation</span>
              <p>{activeDetails.phaseInfo.astronomy}</p>
            </div>
            <div className="context-box context-astrology">
              <span className="context-badge">Traditional Astrological Reflection</span>
              <p>{activeDetails.phaseInfo.astrologyNote}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="moon-calendar-section" aria-labelledby="calendar-grid-heading">
        <div className="calendar-toolbar">
          <div>
            <p className="section-eyebrow">Monthly Visual Ephemeris</p>
            <h2 id="calendar-grid-heading" className="section-title">
              {formatMonthTitle(viewYear, viewMonth)}
            </h2>
          </div>

          <div className="calendar-nav">
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              ← Prev
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={handleJumpToday}
            >
              Today
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              Next →
            </button>
          </div>
        </div>

        <div className="lunar-calendar-card">
          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="calendar-weekday">
                {wd}
              </div>
            ))}
          </div>

          <div className="calendar-days-grid">
            {monthCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="calendar-day is-empty" aria-hidden="true" />;
              }

              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`calendar-day ${isToday ? 'is-today' : ''} ${
                    isSelected ? 'is-selected' : ''
                  } ${cell.exactEvent ? 'has-event' : ''}`}
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${formatApiReadingDate(cell.dateKey)}: ${
                    cell.details.phaseName
                  }, ${cell.details.illuminationPercent}% illuminated${
                    cell.exactEvent ? ` — ${cell.exactEvent.name}` : ''
                  }`}
                  aria-pressed={isSelected}
                >
                  <span className="day-number">{cell.day}</span>
                  <MoonVisual
                    illumination={cell.details.illumination}
                    waxing={cell.details.waxing}
                    size={28}
                  />
                  <span className="day-illum">
                    {Math.round(cell.details.illuminationPercent)}%
                  </span>
                  {cell.exactEvent && (
                    <span className="day-event-dot" title={cell.exactEvent.name}>
                      {cell.exactEvent.id === 'full-moon'
                        ? 'Full'
                        : cell.exactEvent.id === 'new-moon'
                        ? 'New'
                        : cell.exactEvent.id === 'first-quarter'
                        ? '1st Q'
                        : '3rd Q'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {monthEvents.length > 0 && (
          <div className="month-events-strip">
            <h3>Key Lunar Dates in {formatMonthTitle(viewYear, viewMonth)} (IST)</h3>
            <div className="month-events-list">
              {monthEvents.map((cell) => (
                <div key={`ev-${cell.key}`} className="month-event-pill">
                  <strong>{cell.exactEvent.name}</strong>
                  <span>{formatIstDateTime(cell.exactEvent.date)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="moon-guide-section" aria-labelledby="moon-guide-heading">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">Understanding the Cycle</p>
            <h2 id="moon-guide-heading" className="section-title">
              The Eight Lunar Phases
            </h2>
          </div>
        </div>

        <div className="moon-guide-grid">
          {MOON_PHASE_GUIDE.map((phase) => (
            <article key={phase.id} className="moon-guide-card">
              <div className="guide-card-top">
                <MoonVisual
                  illumination={phase.previewFraction}
                  waxing={phase.waxing}
                  size={44}
                />
                <div>
                  <h3>{phase.name}</h3>
                  <span className="guide-angle">{phase.elongationRange}</span>
                </div>
              </div>
              <p className="guide-astro">
                <strong>Astronomy:</strong> {phase.astronomy}
              </p>
              <p className="guide-reflection">
                <strong>Tradition:</strong> {phase.astrologyNote}
              </p>
            </article>
          ))}
        </div>
      </section>

      <p className="feature-disclaimer">
        Lunar phase times, illumination percentages, and moon ages are calculated
        astronomically using Jean Meeus&rsquo;s <em>Astronomical Algorithms</em>{' '}
        (Chapters 48 &amp; 49) and displayed in India Standard Time (Asia/Kolkata).
        Traditional astrological notes are offered separately for reflection.
      </p>
    </div>
  );
}
