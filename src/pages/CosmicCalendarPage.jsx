import { useMemo, useState } from 'react';
import PageMeta from '../components/PageMeta.jsx';
import MoonVisual from '../components/MoonVisual.jsx';
import CosmicEventDetail from '../components/calendar/CosmicEventDetail.jsx';
import { EVENT_CATEGORIES } from '../data/cosmicCalendarData.js';
import {
  findPersonalTransitsForDate,
  getActiveRetrogrades,
  getCosmicCalendarMonth,
} from '../utils/cosmicCalendar.js';
import {
  getKolkataYearMonth,
  getMoonPhaseDetails,
} from '../utils/moonCalculations.js';
import { formatApiReadingDate, getKolkataDateKey } from '../utils/dateUtils.js';
import { calculateNatalChart } from '../utils/birthChart.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatMonthTitle(year, monthIndex) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
}

function buildCalendarGridCells(year, monthIndex) {
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({ empty: true, key: `pad-${i}` });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`;
    const noonIst = new Date(Date.UTC(year, monthIndex, day, 6, 30, 0));
    cells.push({
      empty: false,
      key: dateKey,
      day,
      dateKey,
      noonIst,
      moon: getMoonPhaseDetails(noonIst),
    });
  }

  return cells;
}

export default function CosmicCalendarPage() {
  const { now, activeChart } = useCosmic();
  const { birthProfile } = useUserData();

  const todayYM = useMemo(() => getKolkataYearMonth(now), [now]);
  const todayKey = useMemo(() => getKolkataDateKey(now), [now]);

  const [viewYear, setViewYear] = useState(todayYM.year);
  const [viewMonth, setViewMonth] = useState(todayYM.monthIndex);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Prefer saved account birth profile, falling back to session-calculated chart if present.
  const personalChart = useMemo(() => {
    if (activeChart) return activeChart;
    if (!birthProfile) return null;
    try {
      return calculateNatalChart(birthProfile);
    } catch {
      return null;
    }
  }, [activeChart, birthProfile]);

  const monthData = useMemo(
    () => getCosmicCalendarMonth(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const gridCells = useMemo(
    () => buildCalendarGridCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const filteredEvents = useMemo(() => {
    if (categoryFilter === 'all') return monthData.events;
    return monthData.events.filter((ev) => ev.category === categoryFilter);
  }, [monthData, categoryFilter]);

  const filteredByDate = useMemo(() => {
    const map = new Map();
    for (const ev of filteredEvents) {
      if (!map.has(ev.dateKey)) map.set(ev.dateKey, []);
      map.get(ev.dateKey).push(ev);
    }
    return map;
  }, [filteredEvents]);

  const selectedDateUtc = useMemo(() => {
    if (selectedDateKey === todayKey) return now;
    const [y, m, d] = selectedDateKey.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 6, 30, 0));
  }, [selectedDateKey, todayKey, now]);

  const selectedMoon = useMemo(
    () => getMoonPhaseDetails(selectedDateUtc),
    [selectedDateUtc]
  );

  const selectedRetrogrades = useMemo(
    () => getActiveRetrogrades(selectedDateUtc),
    [selectedDateUtc]
  );

  const personalTransits = useMemo(
    () => findPersonalTransitsForDate(personalChart, selectedDateUtc),
    [personalChart, selectedDateUtc]
  );

  const shiftMonth = (delta) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    const nextY = next.getUTCFullYear();
    const nextM = next.getUTCMonth();
    setViewYear(nextY);
    setViewMonth(nextM);
    setSelectedDateKey(
      nextY === todayYM.year && nextM === todayYM.monthIndex
        ? todayKey
        : `${nextY}-${String(nextM + 1).padStart(2, '0')}-01`
    );
  };

  const handleJumpToday = () => {
    setViewYear(todayYM.year);
    setViewMonth(todayYM.monthIndex);
    setSelectedDateKey(todayKey);
  };

  const monthTitle = formatMonthTitle(viewYear, viewMonth);
  const selectedEvents = filteredByDate.get(selectedDateKey) || [];

  return (
    <div className="feature-page container cosmic-calendar-page">
      <PageMeta
        title="Cosmic Calendar"
        description="Interactive monthly astrology and astronomy calendar tracking lunar phases, sign ingresses, retrograde stations, and major planetary aspects in Asia/Kolkata."
        path="/cosmic-calendar"
      />

      <section className="page-hero" aria-labelledby="cc-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">Astronomical Sky Ephemeris · Asia/Kolkata</p>
        <h1 id="cc-heading" className="page-title">
          Cosmic Calendar
        </h1>
        <p className="page-subtitle">
          Track exact lunar quarters, planetary sign ingresses, retrograde
          stations, and major aspects calculated locally via{' '}
          <code>astronomy-engine</code>.
        </p>
      </section>

      {/* Toolbar: Month nav + Category filters */}
      <div className="cc-toolbar">
        <div className="cc-month-controls">
          <button
            type="button"
            className="secondary-cosmic-btn"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
          >
            ← Prev
          </button>
          <h2 className="cc-month-heading">{monthTitle}</h2>
          <button
            type="button"
            className="secondary-cosmic-btn"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
          >
            Next →
          </button>
          <button
            type="button"
            className="secondary-cosmic-btn"
            onClick={handleJumpToday}
          >
            Today
          </button>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter cosmic events">
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat.id}
              className={`filter-tab ${categoryFilter === cat.id ? 'is-active' : ''}`}
              onClick={() => setCategoryFilter(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main split layout: Interactive Month Grid + Selected Day Inspector */}
      <div className="cc-main-layout">
        <section className="cc-grid-card" aria-label={`${monthTitle} cosmic event calendar`}>
          <div className="cc-legend" aria-hidden="true">
            <span><i className="cc-dot cat-lunar" /> Lunar</span>
            <span><i className="cc-dot cat-ingress" /> Ingress</span>
            <span><i className="cc-dot cat-retrograde" /> Retrograde</span>
            <span><i className="cc-dot cat-aspect" /> Aspect</span>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="calendar-weekday">
                {wd}
              </div>
            ))}
          </div>

          <div className="cc-days-grid">
            {gridCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="cc-day is-empty" aria-hidden="true" />;
              }

              const dayEvents = filteredByDate.get(cell.dateKey) || [];
              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const categories = Array.from(new Set(dayEvents.map((e) => e.category)));
              const hasLunarQuarter = dayEvents.some((e) => e.category === 'lunar');

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`cc-day ${isToday ? 'is-today' : ''} ${
                    isSelected ? 'is-selected' : ''
                  } ${dayEvents.length > 0 ? 'has-events' : ''}`}
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${formatApiReadingDate(cell.dateKey)}: ${dayEvents.length} event${
                    dayEvents.length === 1 ? '' : 's'
                  }, ${cell.moon.phaseName}`}
                  aria-pressed={isSelected}
                >
                  <div className="cc-day-top">
                    <span className="day-number">{cell.day}</span>
                    {hasLunarQuarter && (
                      <MoonVisual
                        illumination={cell.moon.illumination}
                        waxing={cell.moon.waxing}
                        size={18}
                      />
                    )}
                  </div>

                  {dayEvents.length > 0 && (
                    <div className="cc-day-dots" aria-hidden="true">
                      {categories.map((cat) => (
                        <i key={cat} className={`cc-dot cat-${cat}`} />
                      ))}
                      {dayEvents.length > 1 && (
                        <span className="cc-day-count">{dayEvents.length}</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <CosmicEventDetail
          dateKey={selectedDateKey}
          moonDetails={selectedMoon}
          events={selectedEvents}
          activeRetrogrades={selectedRetrogrades}
          personalTransits={personalTransits}
          hasBirthProfile={Boolean(personalChart)}
        />
      </div>

      {/* Upcoming / Monthly Event Index */}
      <section className="cc-monthly-list-section" aria-labelledby="cc-list-heading">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">Chronological Ephemeris · IST</p>
            <h2 id="cc-list-heading" className="section-title">
              Events in {monthTitle} ({filteredEvents.length})
            </h2>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <p className="empty-filter-state">
            No events match this filter in {monthTitle}.
          </p>
        ) : (
          <div className="cc-event-index-grid">
            {filteredEvents.map((ev) => (
              <button
                key={`idx-${ev.id}`}
                type="button"
                className={`cc-index-item ${
                  ev.dateKey === selectedDateKey ? 'is-selected' : ''
                }`}
                onClick={() => setSelectedDateKey(ev.dateKey)}
              >
                <span className={`cc-dot cat-${ev.category}`} aria-hidden="true" />
                <div>
                  <strong>{ev.title}</strong>
                  <span>{ev.timeIst}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <p className="feature-disclaimer">
        All planetary sign ingresses, retrograde stations, and exact major aspects
        are computed numerically using <code>astronomy-engine</code> (tropical
        ecliptic of date) and converted to India Standard Time (Asia/Kolkata).
        Lunar quarters use Jean Meeus&rsquo;s <em>Astronomical Algorithms</em>{' '}
        (Chapter 49). Traditional astrological meanings are offered separately
        for reflection and entertainment.
      </p>
    </div>
  );
}
